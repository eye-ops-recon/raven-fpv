import { describe, it, assert } from "vitest";
import { defaultParams } from "./defaultParams";
import { defaultState } from "./defaultState";
import { step } from "./step";
import { takeoffDelay } from "./analysis";


describe("ground", () => {
    it("Never goes below the ground", () => {
        const dt = 0.001;
        const duration = 10;
        let state = {...defaultState, z: 10};
        const input = {throttleStick: 0, pitchStick: 0};
        for(let i = 0; i < Math.round(duration / dt); i++){
            state = step(state, defaultParams, input, dt);
            assert(state.z >= 0, `z: ${state.z}`);
        }
        assert(state.vz === 0 && state.z === 0, `v = ${state.vz}, z = ${state.z}`);
    })
    it("Does not vibrate at ground", () => {
        const dt = 0.001;
        const duration = 10;
        let state = {...defaultState};
        const input = {throttleStick: 0, pitchStick: 0};
        for(let i = 0; i < Math.round(duration / dt); i++){
            state = step(state, defaultParams, input, dt);
            assert(state.z === 0 && state.vz === 0, `z: ${state.z}, v: ${state.vz}`);
        }
    })
    it("Clean Takeoff", () => {
        const dt = 0.001;
        const duration = 10;
        let state = {...defaultState};
        const input = {throttleStick: 1, pitchStick: 0};
        let result = Infinity;
        const delay = takeoffDelay(state, defaultParams, input);

        for(let i = 0; i < Math.round(duration / dt); i++){
            state = step(state, defaultParams, input, dt);
            if(state.z > 0){
                result = (i + 1) * dt;
                break;
            }
        }
        assert(result >= delay && result - delay <= dt, 
        `Simulated takeoff ${result} vs expected ${delay}`);
    })
})