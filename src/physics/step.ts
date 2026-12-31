import type {State, Params, Input} from './types';
import { airForce } from './forces';
import { firstOrderLag } from '../math/firstOrderLag';
import { motorCommand } from './throttleCurve';
import { applyGroundConstraint, normalForce } from './ground';
import { pitchRateCommand } from './rateCurve';

export function step(state: State, params: Params, input: Input, dt: number): State {
    
    const uTarget = motorCommand(params, input);
    const uNext = firstOrderLag(state.motor, uTarget, params.motorTau, dt); // exact first-order lag (M2)


    const pitchRate = pitchRateCommand(params, input);
    const thetaNext = state.theta - pitchRate * dt;           // stick forward = nose down = negative theta (A13)

    const updatedState = {...state, motor: uNext, theta: thetaNext}; // force uses the updated motor and angle (same idea as semi-implicit Euler)
    const fAir = airForce(updatedState, params);
    const N = normalForce(updatedState, fAir.z);

    const acceleration = {x: fAir.x / params.mass, z: (fAir.z + N) / params.mass};

    const vXNext = state.vx + dt * acceleration.x;
    const vZNext = state.vz + dt * acceleration.z;

    const zNext = (state.z + vZNext * dt);    //semi-implicit Euler
    const xNext = (state.x + vXNext * dt);

    return applyGroundConstraint({vx: vXNext, vz: vZNext, z: zNext, x: xNext, motor: uNext, theta: updatedState.theta});
}
