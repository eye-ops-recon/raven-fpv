import { describe, it, assert, expect } from "vitest";
import { defaultParams } from "./defaultParams";
import { defaultState } from "./defaultState";
import { createConstantInputArray } from './createConstantInputArray'
import type { Input, State } from './types'
import { simulate } from "./simulate";

const params = defaultParams;
const dt = 0.001;



describe("simulation", () => {
    it("state number = input +1", () => {
        const state = {...defaultState, z: 10};
        let states: State[] = [];
        const sticks: Input[] = createConstantInputArray({throttleStick: 0.64, pitchStick:0}, 10, dt);

        states = simulate(state, params, sticks, dt);
        assert(states.length === sticks.length + 1, 
        `Length of States = ${states.length}, Length of Sticks = ${sticks.length}`);
    })
    it("first element equals initial state", () => {
        const state = {...defaultState, z: 10};
        let states: State[] = [];
        const sticks: Input[] = createConstantInputArray({throttleStick: 0.64, pitchStick:0}, 10, dt);
        states = simulate(state, params, sticks, dt);

        expect(states[0]).toEqual(state);
    })
    it("determinism", () => {
        const state = {...defaultState, z: 10};
        let states1: State[] = [];
        let states2: State[] = [];

        const sticks: Input[] = createConstantInputArray({throttleStick: 0.92135, pitchStick:0}, 5, dt);
        const sticks1: Input[] = createConstantInputArray({throttleStick: 0.1, pitchStick:0}, 10, dt);
        const sticks2: Input[] = createConstantInputArray({throttleStick: 0.2, pitchStick:0}, 10, dt);
        const sticks3: Input[] = createConstantInputArray({throttleStick: 0.63, pitchStick:0}, 15, dt);

        sticks.push(...sticks1);
        sticks.push(...sticks2);
        sticks.push(...sticks3);
        

        states1 = simulate(state, params, sticks, dt);
        states2 = simulate(state, params, sticks, dt);

        expect(states1).toEqual(states2);
    })
})