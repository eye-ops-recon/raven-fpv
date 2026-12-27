import { describe, it, assert } from 'vitest';
import { motorOutputAtHover, terminalVelocity } from './analysis';     
import { defaultParams } from './defaultParams';
import { defaultState } from './defaultState';
import { simulate } from './simulate';
import { findStickForOutput, motorCommand } from './throttleCurve';
import { airForce } from './forces';
import type { Input } from '../physics/types'
import { createConstantInputArray } from './createConstantInputArray';

const params = defaultParams;

const hoverStick = findStickForOutput(motorOutputAtHover(params), params.mid, params.expo);


describe('terminalVelocity', () => {
    it('Terminal velocity is ~0 at hover stick', () => {
        const v = terminalVelocity(params, { stick: hoverStick }, 0);
        assert(Math.abs(v.x) < 1e-5 && Math.abs(v.z) < 1e-5, `vx = ${v.x}, vz = ${v.z}`);
    });
    it('Net force is 0 at hover stick', () => {
        const motorWhenStickAtHover = motorCommand(params, {stick: hoverStick});
        const F = airForce({...defaultState, motor: motorWhenStickAtHover}, params);
        assert(Math.abs(F.x) < 1e-9 && Math.abs(F.z) < 1e-9, `Fx = ${F.x}, Fz = ${F.z}`);
    });
});

describe('Simulation approaches terminal Velocity', () => {

    const sticks0: Input[] = createConstantInputArray({stick: 0}, 30, 0.01);
    const sticks1: Input[] = createConstantInputArray({stick: 1}, 30, 0.01);

    it('Climbing full throttle', () => {
        const input = sticks1[0];
        const motorAtStick = motorCommand(params, input)
        const expected = terminalVelocity(params, input, 0).z;
        const end = simulate({...defaultState, z: 1000, motor: motorAtStick}, params, sticks1, 0.01);
        assert(Math.abs(end[end.length - 1].vz - expected) < 1e-6, `v = ${end[end.length - 1].vz}, expected = ${expected}`);
    });
    it('Free fall at 0 throttle', () => {
        const input = sticks0[0];
        const motorAtStick = motorCommand(params, input)
        const expected = terminalVelocity(params, input, 0).z;
        const end = simulate({...defaultState, z: 1000, motor: motorAtStick}, params, sticks0, 0.01);
        assert(Math.abs(end[end.length - 1].vz - expected) < 1e-6, `v = ${end[end.length - 1].vz}, expected = ${expected}`);
    });
    it('Slowing down while falling faster than the limit', () => {
        const input = sticks0[0];
        const motorAtStick = motorCommand(params, input)
        const expected = terminalVelocity(params, input, 0).z;
        const end = simulate({...defaultState, z: 1000, vz: -40, motor: motorAtStick}, params, sticks0, 0.01);
        assert(Math.abs(end[end.length - 1].vz - expected) < 1e-6, `v = ${end[end.length - 1].vz}, expected = ${expected}`);
    });
});




describe('hoverControl', () => {
    it('Thrust at hover output equals weight', () => {
    const u = motorOutputAtHover(params);
    const thrust = params.maxThrust * u ** 2;
    const weight = params.mass * params.gravity;
    assert(Math.abs(thrust - weight) < 1e-9, `thrust = ${thrust}, weight = ${weight}`);
    });
    it('Hover simulation', () => {

        const curvedParams = {...defaultParams, mid: 0.5, expo: 0.5};
        const sticksHover: Input[] = createConstantInputArray(
            {stick: findStickForOutput(motorOutputAtHover(curvedParams), curvedParams.mid, curvedParams.expo)}, 
            10, 0.01
        );

        const expected = {z: 10, vz: 0};
        const end = simulate({...defaultState, z: 10, motor: motorOutputAtHover(curvedParams)}, curvedParams, sticksHover, 0.01);

        end.forEach(e => {
            assert(Math.abs(e.z - expected.z) < 1e-9 && Math.abs(e.vz - expected.vz) < 1e-9,
            `v = ${e.vz}, expected = ${expected.vz}   -   h = ${e.z}, expected = ${expected.z}`);
        });
    });
});