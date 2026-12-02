import base64
from fastapi.testclient import TestClient
from server.main import create_app

class FakeAnalyzer:
    def analyze(self, raw, target):
        if raw == b'bad-image': raise ValueError('invalid')
        return {'faceCount': 1, 'score': 81.0, 'hint': ''}

HEADERS = {'Authorization': 'Bearer test-pairing-code'}

def test_pairing_required_and_round_returned():
    with TestClient(create_app(FakeAnalyzer(), 'test-pairing-code')) as client:
        assert client.get('/health').json()['service'] == 'emoji-road'
        assert client.get('/ready').status_code == 401
        assert client.get('/ready', headers=HEADERS).status_code == 200
        body = {'image': base64.b64encode(b'fake-test-input').decode(), 'target': 'smile', 'roundId': 4}
        assert client.post('/score', json=body).status_code == 401
        response = client.post('/score', json=body, headers=HEADERS)
        assert response.status_code == 200
        assert response.json()['roundId'] == 4
        assert response.json()['score'] == 81
        assert response.headers['cache-control'] == 'no-store'

def test_malformed_input_and_oversized_body_rejected():
    with TestClient(create_app(FakeAnalyzer(), 'test-pairing-code')) as client:
        for image in ['!!!!', base64.b64encode(b'bad-image').decode()]:
            assert client.post('/score', json={'image': image, 'target': 'smile', 'roundId': 0}, headers=HEADERS).status_code == 422
        assert client.post('/score', json={'image': 'a' * 610000, 'target': 'smile', 'roundId': 0}, headers=HEADERS).status_code == 413
        assert client.post('/score', json={'image': 'AAAA', 'target': 'unsupported', 'roundId': 0}, headers=HEADERS).status_code == 422
