export type State = {
    readonly z: number;                        // height
    readonly x: number;                        // x position 
    readonly vz: number;                       // vertical velocity
    readonly vx: number;                       // horizontal velocity
    readonly motor: number;                    // motor output
    readonly theta: number;                    // angle of the tip by radians  0 while drone is flat  direction: positive counter clockwise
};

export type Params = {
    readonly mass: number;                     // kg
    readonly gravity: number;
    readonly maxThrust: number;                // Unit: Newton
    readonly rho: number;                      // air density
    readonly cd: number;                       // drag coefficient
    readonly area: number;                     // Unit: Meter Square,   Cross-sectional area perpendicular to the direction of motion
    readonly throttleExpo: number;             // Ratio of mixture density at throttle curve    
    readonly pitchExpo: number;                // between 0 and 1, softens the middle of the pitch rate curve
    readonly pitchMaxRate: number;             // Unit: rad/s,       Turnover ratio of the full pitch stick
    readonly pitchCenterSensitivity: number;   // Unit: rad/s per unit stick, slope at center 
    readonly throttleMid: number;              // Imaginary midpoint of the throttle curve
    readonly motorTau: number;                 // Time value of motors changing speed

}

export type Input = {
    throttleStick: number,                     // between 0 and 1
    pitchStick: number,                        // between -1 and 1 
}

export type Sample = {
    time: number,                              // seconds since recording start
    input: Input
}

