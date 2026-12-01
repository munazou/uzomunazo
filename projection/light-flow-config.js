// The red wall is the existing long outer wall at Rhino Y=15.1 m.
// Units: Rhino metres, Z up. Geometry remains revision 03.
// Extend the actual diagonal wall separating rooms 1 and 4 toward the outside.
export const projectionWallLine=[[-14.115382,10.160994],[-12.342778,11.087210]];
const [wallA,wallB]=projectionWallLine;
const wallSlope=(wallB[1]-wallA[1])/(wallB[0]-wallA[0]);
const projectorX=-15.65,receiverY=14.899882;
const projectorY=wallA[1]+wallSlope*(projectorX-wallA[0]);
const receiverRightX=wallA[0]+(receiverY-wallA[1])/wallSlope;
export const projection={
 // Both the source and the right edge of the beam follow that wall in plan.
 origin:[projectorX,projectorY,3.60],target:[-8.25,14.95,2.55],fov:35,aspect:1.5,
};
// End every guide on the actual receiving wall, not on arbitrary frustum corners.
export const projectionOutline=[
 [-11.50,receiverY,.80],[receiverRightX,receiverY,.80],
 [-11.50,receiverY,4.70],[receiverRightX,receiverY,4.70],
];
// Glazed end of the winding space. It transmits the entering beam.
export const glazing={x:-14.015382,yMin:10.30,yMax:12.50,zMin:.60,zMax:4.76,tolerance:.14};
// Unwrapped route through the perimeter and back into the interior.
// Each third coordinate is the local floor level, not a light floating in space.
export const flowRoute=[
 // 1: top room / 2: right ramp / 3: bottom room / 4: left stairs / 5: inner upper room.
 [-8.25,14.95,.75],[-5.80,14.0,.75],[-3.85,11.90,.75],
 [-3.85,7.60,1.40],[-3.85,3.15,2.25],[-8.0,2.40,2.25],
 [-13.20,2.40,2.25],[-13.20,4.0,2.25],[-13.20,6.95,3.0],
 [-12.70,9.10,3.0],[-9.90,8.80,3.0],[-7.40,8.60,3.0],
];
export const roomCheckpoints=[
 {number:1,point:[-7.0,13.6,.75]},
 {number:2,point:[-3.85,7.6,1.40]},
 {number:3,point:[-8.0,2.4,2.25]},
 {number:4,point:[-13.2,6.95,3.0]},
 {number:5,point:[-9.9,8.8,3.0]},
];
export function toWorld([x,y,z]){return[x+7,z,-y+8];}
export function isGlazingWorld(p){return Math.abs(p.x-(glazing.x+7))<glazing.tolerance&&p.z>8-glazing.yMax&&p.z<8-glazing.yMin&&p.y>glazing.zMin&&p.y<glazing.zMax;}
export function attenuation(fraction){return .68*Math.exp(-2.7*Math.max(0,Math.min(1,fraction)))+.035;}
