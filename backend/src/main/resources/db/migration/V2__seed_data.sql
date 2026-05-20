-- V2: Seed data - drill templates and initial certifications

-- Insert drill templates (is_template = true, user_id = null)
INSERT INTO ai_drills (user_id, trade_category, scenario_title, scenario_description, symptoms, options, correct_answer, explanation, safety_notes, difficulty, xp_reward, is_template) VALUES

-- ELECTRICAL
(NULL, 'ELECTRICAL', 'Transformer Overheating Emergency',
 'A 500kVA distribution transformer at an industrial facility is showing signs of overheating. The facility has been running at full capacity for 12 hours.',
 ARRAY['Transformer temperature gauge reading 95°C (normal max: 85°C)', 'Burning smell near transformer enclosure', 'Slight humming noise louder than usual', 'One phase voltage reading 5% lower than others'],
 '[{"id":0,"text":"Immediately shut down all loads and call emergency services"},{"id":1,"text":"Check cooling fans, inspect for blocked ventilation, measure load current on all phases, and reduce non-critical loads"},{"id":2,"text":"Pour water on the transformer to cool it down"},{"id":3,"text":"Ignore it and continue operations until shift change"}]',
 1,
 'The correct approach is systematic diagnosis: verify cooling systems are operational, check for ventilation blockages, measure load balance across phases, and reduce load if overloaded. Immediate shutdown may not be necessary if cooling can be restored. Never use water on electrical equipment.',
 'Always de-energize before physical inspection. Maintain safe distance from overheating transformers. Use IR thermometer for non-contact temperature measurement.',
 'INTERMEDIATE', 75, TRUE),

(NULL, 'ELECTRICAL', 'Circuit Breaker Tripping Repeatedly',
 'A 3-phase circuit breaker in a manufacturing plant keeps tripping every 2-3 hours. The circuit powers a CNC machine and lighting panel.',
 ARRAY['Breaker trips after 2-3 hours of operation', 'No visible damage to wiring', 'CNC machine runs normally before trip', 'Breaker feels warm to touch after reset'],
 '[{"id":0,"text":"Replace the circuit breaker immediately with a higher amperage model"},{"id":1,"text":"Check actual load current vs breaker rating, inspect for loose connections, test for ground faults, and verify thermal characteristics"},{"id":2,"text":"Tape the breaker in the ON position to prevent tripping"},{"id":3,"text":"Add more equipment to the same circuit to balance the load"}]',
 1,
 'Systematic troubleshooting: measure actual current draw (may be near or exceeding breaker rating), check all connections for looseness (causes resistance heating), use a clamp meter to check for ground faults, and verify the breaker thermal rating matches the load profile.',
 'Never bypass safety devices. Always use appropriate PPE when working on live panels. Verify circuit is de-energized before inspecting connections.',
 'BEGINNER', 50, TRUE),

-- HVAC
(NULL, 'HVAC', 'HVAC Compressor Failure Diagnosis',
 'A commercial HVAC system serving a 10,000 sq ft office building has stopped cooling. The system is 5 years old and was last serviced 8 months ago.',
 ARRAY['No cold air from supply vents', 'Compressor makes clicking sound then shuts off', 'High pressure switch has tripped', 'Refrigerant sight glass shows bubbles'],
 '[{"id":0,"text":"Add more refrigerant immediately to fix the pressure issue"},{"id":1,"text":"Check refrigerant charge level, inspect condenser coils for blockage, verify compressor capacitor, and check for refrigerant leaks"},{"id":2,"text":"Replace the entire HVAC unit"},{"id":3,"text":"Reset the high pressure switch and restart without investigation"}]',
 1,
 'Bubbles in sight glass indicate low refrigerant charge. High pressure trip with clicking compressor suggests the compressor is trying to start against high head pressure. Check condenser coils for dirt/blockage (most common cause), verify refrigerant charge, and inspect capacitor before assuming compressor failure.',
 'Only EPA-certified technicians should handle refrigerants. Wear safety glasses when working near refrigerant lines. High pressure refrigerant can cause serious injury.',
 'INTERMEDIATE', 75, TRUE),

(NULL, 'HVAC', 'No Heat from Furnace',
 'A gas furnace in a residential building is not producing heat. The thermostat is set to 72°F but the temperature has dropped to 58°F.',
 ARRAY['Thermostat calls for heat but furnace does not ignite', 'Furnace fan runs briefly then shuts off', 'Error code 3 flashes on control board', 'Gas valve clicks but no ignition'],
 '[{"id":0,"text":"Replace the gas valve immediately"},{"id":1,"text":"Check igniter resistance, verify gas pressure, inspect flame sensor for carbon buildup, and check flue for blockage"},{"id":2,"text":"Bypass the safety switches to force ignition"},{"id":3,"text":"Pour lighter fluid near the burner to help ignition"}]',
 1,
 'Error code 3 typically indicates ignition failure. The systematic approach: test igniter resistance (should be 40-90 ohms when cold), check gas pressure at manifold (3.5" WC for natural gas), clean flame sensor with fine steel wool (carbon buildup prevents flame detection), and inspect flue for bird nests or blockage.',
 'Never bypass safety controls on gas appliances. Ensure gas is shut off before inspecting burner components. Carbon monoxide risk - ensure proper ventilation.',
 'BEGINNER', 50, TRUE),

-- PLUMBING
(NULL, 'PLUMBING', 'Water Hammer in Commercial Building',
 'A 6-story commercial building is experiencing loud banging noises in the plumbing system whenever faucets or valves are closed quickly.',
 ARRAY['Loud banging/hammering sound when valves close', 'Noise occurs throughout the building', 'Some pipe joints showing signs of stress', 'Water pressure measured at 95 PSI at main'],
 '[{"id":0,"text":"Replace all pipes in the building"},{"id":1,"text":"Install water hammer arrestors at problem fixtures, reduce system pressure to 60-80 PSI, and add air chambers at high-velocity points"},{"id":2,"text":"Open all valves slowly by hand every time"},{"id":3,"text":"Drain the entire system and refill slowly"}]',
 1,
 'Water hammer is caused by sudden velocity changes in water flow. Primary solutions: install water hammer arrestors (sized per fixture unit count), reduce system pressure to recommended 60-80 PSI using a pressure reducing valve, and ensure proper pipe support to prevent movement. Air chambers can also absorb shock.',
 'High water pressure (>80 PSI) can damage fixtures and cause pipe failures. Always shut off water supply before working on pipes. Use proper pipe support to prevent stress fractures.',
 'INTERMEDIATE', 75, TRUE),

-- WELDING
(NULL, 'WELDING', 'Porosity in MIG Weld',
 'An apprentice welder is producing MIG welds on structural steel with excessive porosity (small holes/voids visible in the weld bead).',
 ARRAY['Multiple small holes visible in completed weld', 'Weld bead appears rough and irregular', 'Shielding gas flow meter reads 20 CFH', 'Base metal has mill scale and light rust'],
 '[{"id":0,"text":"Increase wire feed speed to fill the holes"},{"id":1,"text":"Clean base metal thoroughly, check gas flow for leaks, verify correct gas mixture, and adjust travel speed and angle"},{"id":2,"text":"Weld over the porosity with another pass immediately"},{"id":3,"text":"Reduce voltage to slow down the weld pool"}]',
 1,
 'Porosity is caused by gas contamination of the weld pool. Primary causes: contaminated base metal (rust, oil, mill scale must be ground clean), shielding gas issues (check for leaks in hose/connections, verify 15-25 CFH flow rate, ensure correct gas mix for material), incorrect technique (travel speed too fast, gun angle wrong). Clean metal is the most common fix.',
 'Always wear proper welding PPE: auto-darkening helmet (shade 10-13 for MIG), leather gloves, flame-resistant clothing. Ensure adequate ventilation - welding fumes are hazardous.',
 'BEGINNER', 50, TRUE),

-- MOTOR REPAIR
(NULL, 'MOTOR_REPAIR', 'Three-Phase Motor Vibration',
 'A 50HP three-phase induction motor driving a centrifugal pump is exhibiting excessive vibration. The motor was recently reinstalled after bearing replacement.',
 ARRAY['Vibration level 3x higher than baseline', 'Vibration frequency matches motor RPM', 'Bearing temperature normal', 'Motor runs but pump output reduced'],
 '[{"id":0,"text":"Replace the motor immediately"},{"id":1,"text":"Check shaft alignment with dial indicator, verify coupling condition, inspect for rotor imbalance, and confirm proper base mounting"},{"id":2,"text":"Add more grease to the bearings to dampen vibration"},{"id":3,"text":"Increase motor speed to push through the vibration"}]',
 1,
 'Vibration at 1x RPM frequency after reinstallation strongly suggests misalignment or imbalance. Check: shaft alignment (angular and parallel) using dial indicators or laser alignment tool (tolerance: 0.002" TIR), coupling condition (worn elastomers cause vibration), rotor balance (if dropped during reinstall), and base bolt torque. Misalignment is the most common cause post-reinstallation.',
 'Lock out/tag out before any mechanical inspection. Rotating equipment can cause severe injury. Use vibration analyzer for accurate diagnosis.',
 'ADVANCED', 100, TRUE);

-- Insert certification definitions for all users (will be assigned per user)
-- These are templates - actual user certifications created on registration

-- Create a function to initialize user data
CREATE OR REPLACE FUNCTION initialize_user_data(p_user_id BIGINT)
RETURNS VOID AS $$
BEGIN
    -- Initialize skills
    INSERT INTO skills (user_id, skill_name, score, xp, level) VALUES
    (p_user_id, 'ELECTRICAL_WIRING', 0, 0, 1),
    (p_user_id, 'TRANSFORMER_DIAGNOSTICS', 0, 0, 1),
    (p_user_id, 'HVAC_DIAGNOSTICS', 0, 0, 1),
    (p_user_id, 'PLUMBING', 0, 0, 1),
    (p_user_id, 'WELDING', 0, 0, 1),
    (p_user_id, 'SAFETY_COMPLIANCE', 0, 0, 1),
    (p_user_id, 'TROUBLESHOOTING', 0, 0, 1),
    (p_user_id, 'MOTOR_REPAIR', 0, 0, 1),
    (p_user_id, 'HYDRAULIC_SYSTEMS', 0, 0, 1)
    ON CONFLICT (user_id, skill_name) DO NOTHING;

    -- Initialize certifications
    INSERT INTO certifications (user_id, certification_name, description, badge_icon, status, required_xp) VALUES
    (p_user_id, 'Safety Expert', 'Demonstrated mastery of industrial safety protocols and procedures', 'shield', 'LOCKED', 500),
    (p_user_id, 'Pipe Installation Specialist', 'Proficient in commercial and industrial pipe installation and repair', 'pipe', 'LOCKED', 750),
    (p_user_id, 'HVAC Beginner', 'Foundational knowledge of HVAC systems diagnosis and maintenance', 'thermometer', 'LOCKED', 300),
    (p_user_id, 'Electrical Troubleshooter', 'Skilled in diagnosing and resolving electrical system faults', 'zap', 'LOCKED', 600),
    (p_user_id, 'Industrial Maintenance Technician', 'Comprehensive industrial maintenance and repair competency', 'wrench', 'LOCKED', 1000),
    (p_user_id, 'Transformer Diagnostics Expert', 'Advanced expertise in transformer testing and fault diagnosis', 'cpu', 'LOCKED', 800)
    ON CONFLICT DO NOTHING;

    -- Initialize leaderboard entry
    INSERT INTO leaderboard (user_id, total_xp, rank) VALUES (p_user_id, 0, NULL)
    ON CONFLICT (user_id) DO NOTHING;
END;
$$ LANGUAGE plpgsql;
