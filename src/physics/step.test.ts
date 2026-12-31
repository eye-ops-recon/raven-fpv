import {describe, it, assert} from 'vitest';
import { simulate } from './simulate';
import { defaultParams } from './defaultParams';
import { defaultState } from './defaultState';
import { motorCommand } from './throttleCurve';
import { createConstantInputArray } from './createConstantInputArray'
import type { Input, State, Params } from './types'
import { degreesToRadians } from '../math/degreesToRadians';


describe('step: motor lag', () => {
    it('Motor closes ~%63 of diff after τ time', () => {
        const state = {...defaultState, vz: 10, z: 10};
        const params = defaultParams;
        const dt = defaultParams.motorTau / 100;

        const sticks0: Input[] = createConstantInputArray({throttleStick: 0, pitchStick: 0}, 10, dt);
        const sticks07: Input[] = createConstantInputArray({throttleStick: 0.7, pitchStick: 0}, params.motorTau, dt);

        let states1: State[] = [];
        let states2: State[] = [];
        

        states1 = simulate(state, params, sticks0, dt);
        states2 = simulate(state, params, sticks07, dt);
        const motorDesired = motorCommand(params, {throttleStick: 0.7, pitchStick: 0});
        const diff = ((states2[states2.length -1].motor - states1[states1.length -1].motor)
         / (motorDesired - states1[states1.length -1].motor));
        assert(Math.abs(diff - (1 - 1/Math.E)) <  1e-6, 
        `Closed Difference: ${diff}, 
        stage 1 speed, height, motor: ${states1[states1.length -1].vz},
         ${states1[states1.length -1].z}, ${states1[states1.length -1].motor}
        end speed, height, motor: ${states2[states2.length -1].vz},
         ${states2[states2.length -1].z}, ${states2[states2.length -1].motor}`);
    });
});

describe('step: pitch', () => {
    const dt = 0.01;
    const params: Params = {...defaultParams, pitchMaxRate: degreesToRadians(670)};
    const start: State = {...defaultState, z: 10};
    const forward: Input[] = createConstantInputArray({throttleStick: 0, pitchStick: 1}, 0.1, dt);

    it('Full forward for 0.1 s tilts the nose down by 67 degrees', () => {
        const states = simulate(start, params, forward, dt);
        const theta = states[states.length - 1].theta;
        const expected = degreesToRadians(-67);      // 670 deg/s * 0.1 s

        assert(Math.abs(theta - expected) < 1e-9, `theta = ${theta}, expected = ${expected}`);
    });
    it('Full backward for 0.1 s tilts the nose up by 67 degrees', () => {
        const backward: Input[] = createConstantInputArray({throttleStick: 0, pitchStick: -1}, 0.1, dt);
        const states = simulate(start, params, backward, dt);
        const theta = states[states.length - 1].theta;
        const expected = degreesToRadians(+67);      // -670 deg/s * 0.1 s

        assert(Math.abs(theta - expected) < 1e-9, `theta = ${theta}, expected = ${expected}`);
    });
    it('Full forward for 0.1 s + 0 for 0.1 s tilts the nose down by 67 degrees and stays', () => {
        
        const still: Input[] = createConstantInputArray({throttleStick: 0, pitchStick: 0}, 0.1, dt);            
        const states = simulate(start, params, [...forward, ...still], dt);

        const theta = states[states.length - 1].theta;
        const expected = degreesToRadians(-67);      // 670 deg/s * 0.1 s

        assert(Math.abs(theta - expected) < 1e-9, `theta = ${theta}, expected = ${expected}`);
    });
});