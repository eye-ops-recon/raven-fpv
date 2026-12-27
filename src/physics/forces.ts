import type {State, Params} from './types';
import type { Vec2 } from '../math/vec2';

export function airForce(state: State, params: Params): Vec2{

    const T = params.maxThrust * state.motor**2;

    const thrustX = -Math.sin(state.theta) * T;
    const thrustZ = Math.cos(state.theta) * T;
    

    const weight = params.gravity * params.mass;

    const AR: Vec2 = calculateAirResistance(state.vx, state.vz, params);

    return {x: thrustX - AR.x , z: thrustZ - weight - AR.z};
}

function calculateAirResistance(vx: number, vz:number, params: Params): Vec2{

    const v = Math.sqrt(vx ** 2 + vz ** 2);
    const RV = 1/2 * params.rho * params.cd * params.area * v;

    const airResistanceX = vx * RV;
    const airResistanceZ = vz * RV;

    return {x: airResistanceX, z: airResistanceZ};  
}
