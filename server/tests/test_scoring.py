import pytest
from server.scoring import REQUIRED, TARGETS, expression_score

def shape(**values):
    return {**dict.fromkeys(REQUIRED, 0.), **values}

def test_neutral_does_not_pass_any_target():
    assert all(expression_score(target, shape()) <= 60 for target in TARGETS)

@pytest.mark.parametrize('target,values', [
    ('smile', dict(mouthSmileLeft=.8, mouthSmileRight=.8)),
    ('surprise', dict(jawOpen=.7, browInnerUp=.5)),
    ('kiss', dict(mouthPucker=.8)),
    ('wink', dict(eyeBlinkLeft=.9, eyeBlinkRight=.05)),
    ('sleepy', dict(eyeBlinkLeft=.9, eyeBlinkRight=.9)),
])
def test_distinct_supported_poses_pass(target, values):
    assert expression_score(target, shape(**values)) > 60

def test_closed_eyes_not_a_wink_and_open_mouth_not_a_kiss():
    assert expression_score('wink', shape(eyeBlinkLeft=.9, eyeBlinkRight=.9)) <= 60
    assert expression_score('kiss', shape(mouthPucker=.9, jawOpen=.9)) <= 60

def test_missing_nan_and_unknown_rejected():
    for target, values in [('smile', {}), ('nope', shape()), ('smile', shape(jawOpen=float('nan')))]:
        with pytest.raises(ValueError): expression_score(target, values)
