import { describe, it, assert } from "vitest";
import { applyRateCurve } from "./rateCurve";


describe('rateCurvePoint', () => {
    it('pitch at 0', () => {
        const r = applyRateCurve(0, 700, 100, 0.8);
        assert(Math.abs(r - 0) < 1e-9, `r = ${r}`);
    });
    it('Stick at 1', () => {
        const r = applyRateCurve(1, 700, 100, 0.8);
        assert(Math.abs(r - 700) < 1e-9, `r = ${r}`);
    });
    it('Stick at 0.5', () => {
        const r = applyRateCurve(0.5, 700, 100, 0.8);
        assert(Math.abs(r - 80) < 1e-9, `r = ${r}`);
    });
    it('Stick at -0.5', () => {
        const r = applyRateCurve(-0.5, 700, 100, 0.8);
        assert(Math.abs(r + 80) < 1e-9, `r = ${r}`);
    });
    it('Sensitivity > max rate', () => {
        assert.throws(() => applyRateCurve(0.5, 700, 800, 0.8), "Center Sensitivity");
    });
        it('expo > 1', () => {
        assert.throws(() => applyRateCurve(0.5, 700, 100, 1.5), "Expo");
    });
})
