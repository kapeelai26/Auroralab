# Aurora Lab V12 — Direct Manipulation & Visible Science Processes

## Improvements in this build
- Apparatus can be directly dragged on the 3D workbench by default. Dragging empty bench space continues to orbit the camera; mouse wheel zoom remains available.
- Selected apparatus can also be moved with the directional buttons / arrow keys and rotated in 15-degree steps with the rotate buttons or Q/E keys.
- Object transforms are preserved while changing experiment controls and can be reset with Reset layout.
- Circuit bulbs now use emissive glass, a visible halo and point-light illumination when a complete circuit is run with the switch closed. The live-state animation pulses the glow.
- The fizzing flask now contains individually animated CO₂ bubbles. Bubble count and motion respond to the vinegar and baking-soda controls after Run.
- The greenhouse scene now explicitly shows a Sun, incoming yellow shortwave rays, an atmospheric shell, Earth, outgoing infrared rays and some re-emitted infrared energy returning toward the surface. The greenhouse-gas control changes the amount of return-path energy shown; sunlight control changes the source illumination.
- The water-cycle scene now has a visible Sun and rays, with animated water-vapour particles when the experiment is run.
- Rainfall animation responds to the rainfall control; particle and other existing simulations continue to use the experiment controls.

## How to interact
- Drag an apparatus to move it. Drag empty space to rotate the camera. Scroll to zoom.
- Select an apparatus from the dropdown if it is difficult to click directly.
- Use arrows to reposition and ⟲ / ⟳ to rotate the selected apparatus. Keyboard: arrows move, Q/E rotate (when the canvas has focus).
- Use Reset layout to restore the original apparatus arrangement.

## Important scope notes
- Each apparatus is a movable unit; internal parts such as a bulb filament are not independently detachable components in this build.
- Circuit wiring is still connected through the labelled wire controls, not by physically dragging a loose wire end between terminals. The electrical model is a simplified school-level simulation, not a circuit solver for arbitrary user-built topologies.
- Greenhouse and water-cycle visuals are conceptual teaching models. They do not predict real climate or weather.
- Browser-level interactive testing must be completed on the user's machine after `npm install` and `npm start`; this build was checked for JavaScript syntax and package structure in the available environment.
