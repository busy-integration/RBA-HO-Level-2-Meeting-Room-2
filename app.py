from flask import Flask, jsonify, request, send_from_directory, g
import database
import price_cache

app = Flask(__name__, static_folder="static")


@app.teardown_appcontext
def close_db(exception):
    db = g.pop("db", None)
    if db is not None:
        db.close()


@app.route("/")
def index():
    return send_from_directory("static", "index.html")


@app.route("/api/holdings", methods=["GET"])
def get_holdings():
    rows = database.get_all_holdings()
    tickers = [r["ticker"] for r in rows]
    prices = price_cache.get_prices(tickers) if tickers else {}

    holdings = []
    total_value = 0.0
    total_cost = 0.0
    has_cost_basis = False

    for row in rows:
        ticker = row["ticker"]
        shares = row["shares"]
        avg_buy = row["avg_buy_price"]
        current_price = prices.get(ticker)

        current_value = round(current_price * shares, 2) if current_price is not None else None

        if avg_buy and avg_buy > 0:
            cost_basis = round(avg_buy * shares, 2)
            has_cost_basis = True
        else:
            cost_basis = None

        if current_value is not None and cost_basis is not None:
            gain_loss = round(current_value - cost_basis, 2)
            gain_loss_pct = round((gain_loss / cost_basis) * 100, 2) if cost_basis else None
        else:
            gain_loss = None
            gain_loss_pct = None

        if current_value is not None:
            total_value += current_value
        if cost_basis is not None:
            total_cost += cost_basis

        holdings.append({
            "id": row["id"],
            "ticker": ticker,
            "shares": shares,
            "avg_buy_price": avg_buy if avg_buy else None,
            "current_price": current_price,
            "current_value": current_value,
            "cost_basis": cost_basis,
            "gain_loss": gain_loss,
            "gain_loss_pct": gain_loss_pct,
            "price_cached": ticker in price_cache._cache,
        })

    summary = {
        "total_current_value": round(total_value, 2),
        "total_cost_basis": round(total_cost, 2) if has_cost_basis else None,
        "total_gain_loss": round(total_value - total_cost, 2) if has_cost_basis else None,
        "total_gain_loss_pct": (
            round(((total_value - total_cost) / total_cost) * 100, 2)
            if has_cost_basis and total_cost > 0
            else None
        ),
    }

    return jsonify({"holdings": holdings, "summary": summary})


@app.route("/api/holdings", methods=["POST"])
def add_holding():
    data = request.get_json(silent=True) or {}
    ticker = str(data.get("ticker", "")).upper().strip()
    shares = data.get("shares")
    avg_buy_price = float(data.get("avg_buy_price") or 0)

    if not ticker:
        return jsonify({"error": "ticker is required"}), 400
    if not shares or float(shares) <= 0:
        return jsonify({"error": "shares must be a positive number"}), 400

    result = database.add_holding(ticker, float(shares), avg_buy_price)
    if result is None:
        return jsonify({"error": f"{ticker} is already in your portfolio. Remove it first to update."}), 409

    return jsonify(result), 201


@app.route("/api/holdings/<ticker>", methods=["DELETE"])
def remove_holding(ticker):
    ticker = ticker.upper().strip()
    removed = database.remove_holding(ticker)
    if not removed:
        return jsonify({"error": f"{ticker} not found"}), 404
    return jsonify({"message": f"{ticker} removed"}), 200


if __name__ == "__main__":
    database.init_db()
    app.run(debug=True)
