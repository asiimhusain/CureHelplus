import gzip
import re


def test_anonymous_landing_defers_app_content_and_video(app_client):
    _, client = app_client
    response = client.get("/", headers={"Accept-Encoding": "gzip"})
    assert response.status_code == 200
    assert response.headers["Content-Encoding"] == "gzip"
    html = gzip.decompress(response.data).decode()
    assert 'class="app-booting"' not in html
    assert 'id="dashboard"' not in html
    assert 'preload="none"' in html
    assert 'data-desktop-src=' in html
    assert not re.search(r'id="ch-film"[^>]+\ssrc=', html)


def test_fragment_revalidation_and_video_byte_ranges(app_client):
    _, client = app_client
    headers = {"Accept-Encoding": "gzip"}
    fragment = client.get("/app-content", headers=headers)
    assert b'id="dashboard"' in gzip.decompress(fragment.data)
    assert client.get(
        "/app-content", headers={**headers, "If-None-Match": fragment.headers["ETag"]}
    ).status_code == 304

    html = client.get("/").get_data(as_text=True)
    stylesheet = re.search(r'href="([^"]+/css/style\.css\?v=[^"]+)"', html)[1]
    css = client.get(stylesheet, headers=headers)
    assert css.cache_control.immutable
    assert css.headers["Content-Encoding"] == "gzip"
    assert gzip.decompress(css.data)

    video = re.search(r'data-desktop-src="([^"]+)"', html)[1]
    segment = client.get(video, headers={**headers, "Range": "bytes=0-63"})
    assert segment.status_code == 206
    assert len(segment.data) == 64
    assert "Content-Encoding" not in segment.headers
    assert b"ftyp" in segment.data
