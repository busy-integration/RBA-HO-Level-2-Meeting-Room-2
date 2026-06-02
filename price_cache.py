import time
import yfinance as yf

_cache: dict = {}
CACHE_TTL = 60


def _fetch_single(ticker: str) -> float | None:
    try:
        info = yf.Ticker(ticker).fast_info
        price = info.get("last_price") or info.get("lastPrice")
        return float(price) if price else None
    except Exception:
        return None


def get_prices(tickers: list[str]) -> dict[str, float | None]:
    now = time.time()
    result = {}
    to_fetch = []

    for t in tickers:
        cached = _cache.get(t)
        if cached and now < cached["expires_at"]:
            result[t] = cached["price"]
        else:
            to_fetch.append(t)

    if not to_fetch:
        return result

    if len(to_fetch) == 1:
        price = _fetch_single(to_fetch[0])
        if price is not None:
            _cache[to_fetch[0]] = {"price": price, "expires_at": now + CACHE_TTL}
        result[to_fetch[0]] = price
    else:
        try:
            data = yf.download(to_fetch, period="1d", progress=False, auto_adjust=True)
            close = data["Close"]
            for t in to_fetch:
                try:
                    price = float(close[t].dropna().iloc[-1])
                    _cache[t] = {"price": price, "expires_at": now + CACHE_TTL}
                    result[t] = price
                except Exception:
                    # fall back to individual fetch for tickers missing from batch
                    price = _fetch_single(t)
                    if price is not None:
                        _cache[t] = {"price": price, "expires_at": now + CACHE_TTL}
                    result[t] = price
        except Exception:
            for t in to_fetch:
                price = _fetch_single(t)
                if price is not None:
                    _cache[t] = {"price": price, "expires_at": now + CACHE_TTL}
                result[t] = price

    return result
