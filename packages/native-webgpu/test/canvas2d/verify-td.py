"""Verify the Canvas development TOP through its downstream Null TOP."""

def verify_canvas2d(root):
    import numpy as np

    top = root.op('cplusplus_canvas')
    output = root.op('null_canvas')
    info = root.op('info_canvas')
    original = (top.par.Postprocess.eval(), top.par.Width.eval(), top.par.Height.eval())

    def check(shader, width, height):
        top.par.Postprocess = shader
        top.par.Width = width
        top.par.Height = height
        top.cook(force=True)
        output.cook(force=True)
        pixels = output.numpyArray(delayed=False)
        assert not top.errors(), top.errors()
        assert pixels.shape == (height, width, 4), pixels.shape

        # Coordinates use the Canvas origin. numpyArray() uses bottom-left.
        positions = [(3, 4), (20, 14), (4, 18), (30, 22), (11, 4), (16, 5)]
        expected = [[1, 0, 0, 1], [0, 128 / 255, 0, 128 / 255],
                    [0, 0, 1, 1], [0, 0, 0, 0], [1, 1, 0, 1], [0, 0, 0, 0]]
        if shader:
            expected = [[b, g, r, a] for r, g, b, a in expected]
        for (x, y), color in zip(positions, expected):
            actual = pixels[height - 1 - int(y * height / 24), int(x * width / 32)]
            assert np.allclose(actual, color, atol=1 / 255), (shader, x, y, actual, color)
        gradient = pixels[height - 1 - int(16 * height / 24), int(14 * width / 32)]
        assert np.allclose(gradient, [1, 0.5, 1, 1], atol=0.035), gradient
        glyphs = pixels[int(height / 24):int(3 * height / 24), int(18 * width / 32):, :]
        assert np.count_nonzero(np.all(glyphs > 0.8, axis=-1)) > 12, 'Canvas text did not reach the TOP'

    try:
        check(False, 320, 240)
        check(True, 320, 240)
        check(False, 1280, 720)
        check(True, 1280, 720)
        for i in range(12):
            width, height = (333, 251) if i % 2 else (320, 240)
            check(bool(i % 2), width, height)
            if i % 4 == 1:
                top.par.Reset.pulse()
                check(True, width, height)
            elif i % 4 == 3:
                top.par.Reload.pulse()
                check(False, width, height)
        info.cook(force=True)
        assert 'status\tready' in info.text, info.text
        print('Canvas and shader pixels passed 22 checks, including 720p, resize, Reset, and Reload.')
    finally:
        top.par.Postprocess, top.par.Width, top.par.Height = original
        top.cook(force=True)
        output.cook(force=True)


verify_canvas2d(op('/project1'))
