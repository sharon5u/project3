"""Transparent game scores, NOT emotion recognition or biometric identity.

MediaPipe blendshapes describe muscle movements. These rules map five specific
poses to 0–100. Thresholds need testing with actual players and lighting.
"""
import math

TARGETS = ('smile', 'surprise', 'kiss', 'wink', 'sleepy')
REQUIRED = ('mouthSmileLeft', 'mouthSmileRight', 'jawOpen', 'mouthPucker',
            'eyeBlinkLeft', 'eyeBlinkRight', 'browInnerUp')


def expression_score(target, shapes):
    if target not in TARGETS:
        raise ValueError('Unknown target')
    if any(name not in shapes for name in REQUIRED):
        raise ValueError('Incomplete face measurements')
    if any(not isinstance(shapes[k], (int, float)) or not math.isfinite(shapes[k])
           or not 0 <= shapes[k] <= 1 for k in REQUIRED):
        raise ValueError('Invalid face measurements')
    def ramp(value, full):
        return max(0., min(1., value / full))
    smile = (shapes['mouthSmileLeft'] + shapes['mouthSmileRight']) / 2
    left, right = shapes['eyeBlinkLeft'], shapes['eyeBlinkRight']
    jaw, pucker = shapes['jawOpen'], shapes['mouthPucker']
    if target == 'smile':
        score = ramp(smile, .65) * (1 - .35 * min(left, right))
    elif target == 'surprise':
        # Open mouth is essential; brow lift gives a small bonus.
        score = ramp(jaw, .55) * (.85 + .15 * ramp(shapes['browInnerUp'], .4)) * (1 - .6 * ramp(smile, .65))
    elif target == 'kiss':
        score = ramp(pucker, .60) * (1 - ramp(jaw, .55))
    elif target == 'wink':
        # Either eye is accepted; closing both must not count as a wink.
        score = ramp(max(left, right), .70) * (1 - ramp(min(left, right), .50))
    else:
        score = ramp(min(left, right), .70) * (1 - ramp(jaw, .60))
    return round(100 * max(0., min(1., score)), 1)
