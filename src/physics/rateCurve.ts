import { clamp } from "../math/clamp";
import type { Params, Input } from "./types";

export function applyRateCurve(stick: number, maxRate: number, centerSensitivity: number, expo: number): number{

    if(maxRate < centerSensitivity){
        throw Error("Center Sensitivity can't exceed Max Rate");
    } 

    const R1: number = expo * (maxRate - centerSensitivity);
    const R2: number = (1 - expo) * (maxRate - centerSensitivity);

    if(expo < 0 || expo > 1){
        throw Error("Expo must be between 0 and 1");
    }

    const rate: number = (R1 * stick**5) + (R2 * stick**3) + (centerSensitivity * stick);
    return rate;
}

export function pitchRateCommand(params: Params, input :Input): number{
    const stick = clamp(input.pitchStick, -1, 1);               
    return applyRateCurve(stick, params.pitchMaxRate, params.pitchCenterSensitivity, params.pitchExpo);
};