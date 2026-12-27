import type { State } from "./types";

export function isOnGround(state: State): boolean{
    return state.z <= 0;
}

export function normalForce(state: State, airForceZ: number): number{
    if(airForceZ < 0 && isOnGround(state)){
        return -airForceZ;
    }
    return 0;
}

export function applyGroundConstraint(state: State): State{
    if(isOnGround(state)){
        return { ...state, z: 0, vz: 0, vx: 0, theta: 0};
    }
    return state;
}