import json, sys, types, pathlib
saved = []
class FakeS3:
    def put_object(self, **kw): saved.append(kw)
sys.modules["boto3"] = types.SimpleNamespace(client=lambda *a, **k: FakeS3())
sys.path.insert(0, str(pathlib.Path(__file__).parents[1] / "backend"))
import lambda_function as fn

def call(body, method="POST"):
    return fn.lambda_handler({"requestContext": {"http": {"method": method}}, "body": body}, None)

def test_preflight():
    assert call(None, "OPTIONS")["statusCode"] == 200

def test_analysis_is_returned_and_stored():
    r = call(json.dumps({"text": "Amazon Web Services makes deployment great. Seattle is wonderful."}))
    data = json.loads(r["body"])
    assert r["statusCode"] == 200
    assert data["sentiment"]["overall"] == "POSITIVE"
    assert data["textStatistics"]["sentenceCount"] == 2
    assert saved and saved[-1]["Key"].startswith("results/")

def test_empty_text_rejected():
    assert call(json.dumps({"text": ""}))["statusCode"] == 400

def test_invalid_json_rejected():
    assert call("{not json")["statusCode"] == 400
