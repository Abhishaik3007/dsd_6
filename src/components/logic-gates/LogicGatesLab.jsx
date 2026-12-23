import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '../Sidebar';
import Canvas from '../Canvas';
import Toolbar from '../Toolbar';
import { simulateCircuit, validateCircuit, GATE_TYPES } from '../../utils/simulator';
import { getPortCoordinates } from '../../utils/layout';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw } from 'lucide-react';
import { useHub } from '../../context/HubContext';
import { GuidedChallengeCard } from '../common/GuidedChallengeCard';

const PRESETS = {
  empty: { nodes: [], connections: [] },
  basic_gates: {
    nodes: [
      { id: 'in_a', type: GATE_TYPES.INPUT, x: 100, y: 100, value: true, label: 'Input A' },
      { id: 'in_b', type: GATE_TYPES.INPUT, x: 100, y: 220, value: false, label: 'Input B' },
      { id: 'in_c', type: GATE_TYPES.INPUT, x: 100, y: 340, value: true, label: 'Input C' },
      
      { id: 'gate_and', type: GATE_TYPES.AND, x: 320, y: 90, label: 'AND Gate', inputs: [false, false] },
      { id: 'gate_or', type: GATE_TYPES.OR, x: 320, y: 210, label: 'OR Gate', inputs: [false, false] },
      { id: 'gate_not', type: GATE_TYPES.NOT, x: 320, y: 330, label: 'NOT Gate', inputs: [false] },
      
      { id: 'out_and', type: GATE_TYPES.OUTPUT, x: 560, y: 95, label: 'AND Out', inputs: [false] },
      { id: 'out_or', type: GATE_TYPES.OUTPUT, x: 560, y: 215, label: 'OR Out', inputs: [false] },
      { id: 'out_not', type: GATE_TYPES.OUTPUT, x: 560, y: 335, label: 'NOT Out', inputs: [false] },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'in_a', toNodeId: 'gate_and', toPortIndex: 0 },
      { id: 'c2', fromNodeId: 'in_b', toNodeId: 'gate_and', toPortIndex: 1 },
      
      { id: 'c3', fromNodeId: 'in_b', toNodeId: 'gate_or', toPortIndex: 0 },
      { id: 'c4', fromNodeId: 'in_c', toNodeId: 'gate_or', toPortIndex: 1 },
      
      { id: 'c5', fromNodeId: 'in_c', toNodeId: 'gate_not', toPortIndex: 0 },
      
      { id: 'c6', fromNodeId: 'gate_and', toNodeId: 'out_and', toPortIndex: 0 },
      { id: 'c7', fromNodeId: 'gate_or', toNodeId: 'out_or', toPortIndex: 0 },
      { id: 'c8', fromNodeId: 'gate_not', toNodeId: 'out_not', toPortIndex: 0 },
    ]
  },
  half_adder: {
    nodes: [
      { id: 'in_a', type: GATE_TYPES.INPUT, x: 100, y: 150, value: true, label: 'Input A' },
      { id: 'in_b', type: GATE_TYPES.INPUT, x: 100, y: 280, value: true, label: 'Input B' },
      
      { id: 'gate_xor', type: GATE_TYPES.XOR, x: 320, y: 120, label: 'XOR (Sum)', inputs: [false, false] },
      { id: 'gate_and', type: GATE_TYPES.AND, x: 320, y: 260, label: 'AND (Carry)', inputs: [false, false] },
      
      { id: 'out_sum', type: GATE_TYPES.OUTPUT, x: 560, y: 125, label: 'Sum (S)', inputs: [false] },
      { id: 'out_carry', type: GATE_TYPES.OUTPUT, x: 560, y: 265, label: 'Carry (C)', inputs: [false] },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'in_a', toNodeId: 'gate_xor', toPortIndex: 0 },
      { id: 'c2', fromNodeId: 'in_b', toNodeId: 'gate_xor', toPortIndex: 1 },
      
      { id: 'c3', fromNodeId: 'in_a', toNodeId: 'gate_and', toPortIndex: 0 },
      { id: 'c4', fromNodeId: 'in_b', toNodeId: 'gate_and', toPortIndex: 1 },
      
      { id: 'c5', fromNodeId: 'gate_xor', toNodeId: 'out_sum', toPortIndex: 0 },
      { id: 'c6', fromNodeId: 'gate_and', toNodeId: 'out_carry', toPortIndex: 0 },
    ]
  },
  full_adder: {
    nodes: [
      { id: 'in_a', type: GATE_TYPES.INPUT, x: 80, y: 120, value: true, label: 'Input A' },
      { id: 'in_b', type: GATE_TYPES.INPUT, x: 80, y: 240, value: true, label: 'Input B' },
      { id: 'in_cin', type: GATE_TYPES.INPUT, x: 80, y: 380, value: false, label: 'Carry In' },
      
      { id: 'xor1', type: GATE_TYPES.XOR, x: 260, y: 110, label: 'XOR 1', inputs: [false, false] },
      { id: 'xor2', type: GATE_TYPES.XOR, x: 480, y: 170, label: 'XOR 2', inputs: [false, false] },
      
      { id: 'and1', type: GATE_TYPES.AND, x: 260, y: 230, label: 'AND 1', inputs: [false, false] },
      { id: 'and2', type: GATE_TYPES.AND, x: 480, y: 310, label: 'AND 2', inputs: [false, false] },
      
      { id: 'or1', type: GATE_TYPES.OR, x: 680, y: 260, label: 'OR 1', inputs: [false, false] },
      
      { id: 'out_sum', type: GATE_TYPES.OUTPUT, x: 880, y: 175, label: 'Sum Out', inputs: [false] },
      { id: 'out_cout', type: GATE_TYPES.OUTPUT, x: 880, y: 265, label: 'Carry Out', inputs: [false] },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'in_a', toNodeId: 'xor1', toPortIndex: 0 },
      { id: 'c2', fromNodeId: 'in_b', toNodeId: 'xor1', toPortIndex: 1 },
      { id: 'c3', fromNodeId: 'xor1', toNodeId: 'xor2', toPortIndex: 0 },
      { id: 'c4', fromNodeId: 'in_cin', toNodeId: 'xor2', toPortIndex: 1 },
      { id: 'c5', fromNodeId: 'in_a', toNodeId: 'and1', toPortIndex: 0 },
      { id: 'c6', fromNodeId: 'in_b', toNodeId: 'and1', toPortIndex: 1 },
      { id: 'c7', fromNodeId: 'xor1', toNodeId: 'and2', toPortIndex: 0 },
      { id: 'c8', fromNodeId: 'in_cin', toNodeId: 'and2', toPortIndex: 1 },
      { id: 'c9', fromNodeId: 'and1', toNodeId: 'or1', toPortIndex: 0 },
      { id: 'c10', fromNodeId: 'and2', toNodeId: 'or1', toPortIndex: 1 },
      { id: 'c11', fromNodeId: 'xor2', toNodeId: 'out_sum', toPortIndex: 0 },
      { id: 'c12', fromNodeId: 'or1', toNodeId: 'out_cout', toPortIndex: 0 },
    ]
  },
  sr_latch: {
    nodes: [
      { id: 'in_r', type: GATE_TYPES.INPUT, x: 100, y: 130, value: false, label: 'Reset (R)' },
      { id: 'in_s', type: GATE_TYPES.INPUT, x: 100, y: 290, value: false, label: 'Set (S)' },
      
      { id: 'nor1', type: GATE_TYPES.NOR, x: 300, y: 140, label: 'NOR Q', inputs: [false, false] },
      { id: 'nor2', type: GATE_TYPES.NOR, x: 300, y: 280, label: 'NOR Q\u0305', inputs: [false, false] },
      
      { id: 'out_q', type: GATE_TYPES.OUTPUT, x: 540, y: 145, label: 'Q Output', inputs: [false] },
      { id: 'out_qbar', type: GATE_TYPES.OUTPUT, x: 540, y: 285, label: 'Q\u0305 Output', inputs: [false] },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'in_r', toNodeId: 'nor1', toPortIndex: 0 },
      { id: 'c2', fromNodeId: 'in_s', toNodeId: 'nor2', toPortIndex: 1 },
      { id: 'c3', fromNodeId: 'nor2', toNodeId: 'nor1', toPortIndex: 1 },
      { id: 'c4', fromNodeId: 'nor1', toNodeId: 'nor2', toPortIndex: 0 },
      { id: 'c5', fromNodeId: 'nor1', toNodeId: 'out_q', toPortIndex: 0 },
      { id: 'c6', fromNodeId: 'nor2', toNodeId: 'out_qbar', toPortIndex: 0 },
    ]
  },
  d_flip_flop_register: {
    nodes: [
      { id: 'in_d', type: GATE_TYPES.INPUT, x: 100, y: 140, value: true, label: 'Data Input (D)' },
      { id: 'clk1', type: GATE_TYPES.CLOCK, x: 100, y: 260, value: false, label: '1Hz Clock' },
      { id: 'dff1', type: GATE_TYPES.D_FLIP_FLOP, x: 340, y: 190, value: false, label: 'D Flip-Flop', inputs: [false, false] },
      { id: 'out_q', type: GATE_TYPES.OUTPUT, x: 580, y: 195, label: 'State Q (LED)', inputs: [false] },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'in_d', toNodeId: 'dff1', toPortIndex: 0 },
      { id: 'c2', fromNodeId: 'clk1', toNodeId: 'dff1', toPortIndex: 1 },
      { id: 'c3', fromNodeId: 'dff1', toNodeId: 'out_q', toPortIndex: 0 },
    ]
  },
  t_flip_flop_divider: {
    nodes: [
      { id: 'in_t', type: GATE_TYPES.INPUT, x: 100, y: 140, value: true, label: 'Toggle (T)' },
      { id: 'clk1', type: GATE_TYPES.CLOCK, x: 100, y: 260, value: false, label: 'Clock Signal' },
      { id: 'tff1', type: GATE_TYPES.T_FLIP_FLOP, x: 340, y: 190, value: false, label: 'T Flip-Flop', inputs: [false, false] },
      { id: 'out_q', type: GATE_TYPES.OUTPUT, x: 580, y: 195, label: 'Divided Clock Q', inputs: [false] },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'in_t', toNodeId: 'tff1', toPortIndex: 0 },
      { id: 'c2', fromNodeId: 'clk1', toNodeId: 'tff1', toPortIndex: 1 },
      { id: 'c3', fromNodeId: 'tff1', toNodeId: 'out_q', toPortIndex: 0 },
    ]
  },
  jk_flip_flop_toggle: {
    nodes: [
      { id: 'in_j', type: GATE_TYPES.INPUT, x: 100, y: 110, value: true, label: 'Set (J)' },
      { id: 'in_k', type: GATE_TYPES.INPUT, x: 100, y: 230, value: true, label: 'Reset (K)' },
      { id: 'clk1', type: GATE_TYPES.CLOCK, x: 100, y: 350, value: false, label: 'Clock Signal' },
      { id: 'jkff1', type: GATE_TYPES.JK_FLIP_FLOP, x: 340, y: 210, value: false, label: 'JK Flip-Flop', inputs: [false, false, false, false] },
      { id: 'out_q', type: GATE_TYPES.OUTPUT, x: 580, y: 215, label: 'Output Q', inputs: [false] },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'in_j', toNodeId: 'jkff1', toPortIndex: 0 },
      { id: 'c2', fromNodeId: 'in_k', toNodeId: 'jkff1', toPortIndex: 1 },
      { id: 'c3', fromNodeId: 'clk1', toNodeId: 'jkff1', toPortIndex: 2 },
      { id: 'c4', fromNodeId: 'jkff1', toNodeId: 'out_q', toPortIndex: 0 },
    ]
  },
  async_up_counter: {
    nodes: [
      { id: 'vcc', type: GATE_TYPES.INPUT, x: 80, y: 120, value: true, label: 'VCC (High)' },
      { id: 'clk', type: GATE_TYPES.CLOCK, x: 80, y: 260, value: false, label: 'Clock (1Hz)' },
      
      { id: 'ff0', type: GATE_TYPES.T_FLIP_FLOP, x: 300, y: 180, value: false, fallingEdge: true, label: 'FF0 (Bit 0 LSB)', clockState: false },
      { id: 'ff1', type: GATE_TYPES.T_FLIP_FLOP, x: 560, y: 180, value: false, fallingEdge: true, label: 'FF1 (Bit 1)', clockState: false },
      { id: 'ff2', type: GATE_TYPES.T_FLIP_FLOP, x: 820, y: 180, value: false, fallingEdge: true, label: 'FF2 (Bit 2 MSB)', clockState: false },
      
      { id: 'out_q0', type: GATE_TYPES.OUTPUT, x: 1080, y: 100, label: 'Q0 (LSB)' },
      { id: 'out_q1', type: GATE_TYPES.OUTPUT, x: 1080, y: 200, label: 'Q1' },
      { id: 'out_q2', type: GATE_TYPES.OUTPUT, x: 1080, y: 300, label: 'Q2 (MSB)' },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'vcc', toNodeId: 'ff0', toPortIndex: 0 },
      { id: 'c2', fromNodeId: 'clk', toNodeId: 'ff0', toPortIndex: 1 },
      
      { id: 'c3', fromNodeId: 'vcc', toNodeId: 'ff1', toPortIndex: 0 },
      { id: 'c4', fromNodeId: 'ff0', toNodeId: 'ff1', toPortIndex: 1 },
      
      { id: 'c5', fromNodeId: 'vcc', toNodeId: 'ff2', toPortIndex: 0 },
      { id: 'c6', fromNodeId: 'ff1', toNodeId: 'ff2', toPortIndex: 1 },
      
      { id: 'c7', fromNodeId: 'ff0', toNodeId: 'out_q0', toPortIndex: 0 },
      { id: 'c8', fromNodeId: 'ff1', toNodeId: 'out_q1', toPortIndex: 0 },
      { id: 'c9', fromNodeId: 'ff2', toNodeId: 'out_q2', toPortIndex: 0 },
    ]
  },
  async_down_counter: {
    nodes: [
      { id: 'vcc', type: GATE_TYPES.INPUT, x: 80, y: 120, value: true, label: 'VCC (High)' },
      { id: 'clk', type: GATE_TYPES.CLOCK, x: 80, y: 280, value: false, label: 'Clock (1Hz)' },
      
      { id: 'ff0', type: GATE_TYPES.T_FLIP_FLOP, x: 280, y: 180, value: false, fallingEdge: true, label: 'FF0 (Bit 0 LSB)', clockState: false },
      { id: 'not0', type: GATE_TYPES.NOT, x: 460, y: 320, value: true, label: 'NOT Q0 (Q̅0)' },
      
      { id: 'ff1', type: GATE_TYPES.T_FLIP_FLOP, x: 620, y: 180, value: false, fallingEdge: true, label: 'FF1 (Bit 1)', clockState: true },
      { id: 'not1', type: GATE_TYPES.NOT, x: 800, y: 320, value: true, label: 'NOT Q1 (Q̅1)' },
      
      { id: 'ff2', type: GATE_TYPES.T_FLIP_FLOP, x: 960, y: 180, value: false, fallingEdge: true, label: 'FF2 (Bit 2 MSB)', clockState: true },
      
      { id: 'out_q0', type: GATE_TYPES.OUTPUT, x: 1180, y: 100, label: 'Q0 (LSB)' },
      { id: 'out_q1', type: GATE_TYPES.OUTPUT, x: 1180, y: 200, label: 'Q1' },
      { id: 'out_q2', type: GATE_TYPES.OUTPUT, x: 1180, y: 300, label: 'Q2 (MSB)' },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'vcc', toNodeId: 'ff0', toPortIndex: 0 },
      { id: 'c2', fromNodeId: 'clk', toNodeId: 'ff0', toPortIndex: 1 },
      { id: 'c3', fromNodeId: 'ff0', toNodeId: 'not0', toPortIndex: 0 },
      
      { id: 'c4', fromNodeId: 'vcc', toNodeId: 'ff1', toPortIndex: 0 },
      { id: 'c5', fromNodeId: 'not0', toNodeId: 'ff1', toPortIndex: 1 },
      { id: 'c6', fromNodeId: 'ff1', toNodeId: 'not1', toPortIndex: 0 },
      
      { id: 'c7', fromNodeId: 'vcc', toNodeId: 'ff2', toPortIndex: 0 },
      { id: 'c8', fromNodeId: 'not1', toNodeId: 'ff2', toPortIndex: 1 },
      
      { id: 'c9', fromNodeId: 'ff0', toNodeId: 'out_q0', toPortIndex: 0 },
      { id: 'c10', fromNodeId: 'ff1', toNodeId: 'out_q1', toPortIndex: 0 },
      { id: 'c11', fromNodeId: 'ff2', toNodeId: 'out_q2', toPortIndex: 0 },
    ]
  },
  async_mod_n_counter: {
    nodes: [
      { id: 'vcc', type: GATE_TYPES.INPUT, x: 80, y: 120, value: true, label: 'VCC (High)' },
      { id: 'clk', type: GATE_TYPES.CLOCK, x: 80, y: 260, value: false, label: 'Clock (1Hz)' },
      
      { id: 'ff0', type: GATE_TYPES.T_FLIP_FLOP, x: 280, y: 180, value: false, fallingEdge: true, label: 'FF0 (Bit 0 LSB)', clockState: false },
      { id: 'ff1', type: GATE_TYPES.T_FLIP_FLOP, x: 540, y: 180, value: false, fallingEdge: true, label: 'FF1 (Bit 1)', clockState: false },
      { id: 'ff2', type: GATE_TYPES.T_FLIP_FLOP, x: 800, y: 180, value: false, fallingEdge: true, label: 'FF2 (Bit 2 MSB)', clockState: false },
      
      { id: 'and_clr', type: GATE_TYPES.AND, x: 540, y: 360, value: false, label: 'Reset Gate (Q1·Q2)' },
      
      { id: 'out_q0', type: GATE_TYPES.OUTPUT, x: 1060, y: 100, label: 'Q0 (LSB)' },
      { id: 'out_q1', type: GATE_TYPES.OUTPUT, x: 1060, y: 200, label: 'Q1' },
      { id: 'out_q2', type: GATE_TYPES.OUTPUT, x: 1060, y: 300, label: 'Q2 (MSB)' },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'vcc', toNodeId: 'ff0', toPortIndex: 0 },
      { id: 'c2', fromNodeId: 'clk', toNodeId: 'ff0', toPortIndex: 1 },
      { id: 'c3', fromNodeId: 'and_clr', toNodeId: 'ff0', toPortIndex: 2 },
      
      { id: 'c4', fromNodeId: 'vcc', toNodeId: 'ff1', toPortIndex: 0 },
      { id: 'c5', fromNodeId: 'ff0', toNodeId: 'ff1', toPortIndex: 1 },
      { id: 'c6', fromNodeId: 'and_clr', toNodeId: 'ff1', toPortIndex: 2 },
      
      { id: 'c7', fromNodeId: 'vcc', toNodeId: 'ff2', toPortIndex: 0 },
      { id: 'c8', fromNodeId: 'ff1', toNodeId: 'ff2', toPortIndex: 1 },
      { id: 'c9', fromNodeId: 'and_clr', toNodeId: 'ff2', toPortIndex: 2 },
      
      { id: 'c10', fromNodeId: 'ff1', toNodeId: 'and_clr', toPortIndex: 0 },
      { id: 'c11', fromNodeId: 'ff2', toNodeId: 'and_clr', toPortIndex: 1 },
      
      { id: 'c12', fromNodeId: 'ff0', toNodeId: 'out_q0', toPortIndex: 0 },
      { id: 'c13', fromNodeId: 'ff1', toNodeId: 'out_q1', toPortIndex: 0 },
      { id: 'c14', fromNodeId: 'ff2', toNodeId: 'out_q2', toPortIndex: 0 },
    ]
  },
  sync_up_counter: {
    nodes: [
      { id: 'vcc', type: GATE_TYPES.INPUT, x: 80, y: 140, value: true, label: 'VCC (High)' },
      { id: 'clk', type: GATE_TYPES.CLOCK, x: 80, y: 280, value: false, label: 'Master Clock (1Hz)' },
      
      { id: 'ff0', type: GATE_TYPES.T_FLIP_FLOP, x: 300, y: 160, value: false, label: 'FF0 (Bit 0 LSB)', clockState: false },
      { id: 'ff1', type: GATE_TYPES.T_FLIP_FLOP, x: 560, y: 160, value: false, label: 'FF1 (Bit 1)', clockState: false },
      { id: 'and1', type: GATE_TYPES.AND, x: 680, y: 330, value: false, label: 'AND (Q0·Q1)' },
      { id: 'ff2', type: GATE_TYPES.T_FLIP_FLOP, x: 840, y: 160, value: false, label: 'FF2 (Bit 2 MSB)', clockState: false },
      
      { id: 'out_q0', type: GATE_TYPES.OUTPUT, x: 1080, y: 100, label: 'Q0 (LSB)' },
      { id: 'out_q1', type: GATE_TYPES.OUTPUT, x: 1080, y: 200, label: 'Q1' },
      { id: 'out_q2', type: GATE_TYPES.OUTPUT, x: 1080, y: 300, label: 'Q2 (MSB)' },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'vcc', toNodeId: 'ff0', toPortIndex: 0 },
      { id: 'c2', fromNodeId: 'clk', toNodeId: 'ff0', toPortIndex: 1 },
      
      { id: 'c3', fromNodeId: 'ff0', toNodeId: 'ff1', toPortIndex: 0 },
      { id: 'c4', fromNodeId: 'clk', toNodeId: 'ff1', toPortIndex: 1 },
      
      { id: 'c5', fromNodeId: 'ff0', toNodeId: 'and1', toPortIndex: 0 },
      { id: 'c6', fromNodeId: 'ff1', toNodeId: 'and1', toPortIndex: 1 },
      
      { id: 'c7', fromNodeId: 'and1', toNodeId: 'ff2', toPortIndex: 0 },
      { id: 'c8', fromNodeId: 'clk', toNodeId: 'ff2', toPortIndex: 1 },
      
      { id: 'c9', fromNodeId: 'ff0', toNodeId: 'out_q0', toPortIndex: 0 },
      { id: 'c10', fromNodeId: 'ff1', toNodeId: 'out_q1', toPortIndex: 0 },
      { id: 'c11', fromNodeId: 'ff2', toNodeId: 'out_q2', toPortIndex: 0 },
    ]
  },
  sync_down_counter: {
    nodes: [
      { id: 'vcc', type: GATE_TYPES.INPUT, x: 80, y: 140, value: true, label: 'VCC (High)' },
      { id: 'clk', type: GATE_TYPES.CLOCK, x: 80, y: 280, value: false, label: 'Master Clock (1Hz)' },
      
      { id: 'ff0', type: GATE_TYPES.T_FLIP_FLOP, x: 280, y: 140, value: false, label: 'FF0 (Bit 0 LSB)', clockState: false },
      { id: 'not0', type: GATE_TYPES.NOT, x: 440, y: 300, value: true, label: 'NOT Q0 (Q̅0)' },
      
      { id: 'ff1', type: GATE_TYPES.T_FLIP_FLOP, x: 580, y: 140, value: false, label: 'FF1 (Bit 1)', clockState: false },
      { id: 'not1', type: GATE_TYPES.NOT, x: 720, y: 300, value: true, label: 'NOT Q1 (Q̅1)' },
      
      { id: 'and1', type: GATE_TYPES.AND, x: 860, y: 320, value: true, label: 'AND (Q̅0·Q̅1)' },
      { id: 'ff2', type: GATE_TYPES.T_FLIP_FLOP, x: 920, y: 140, value: false, label: 'FF2 (Bit 2 MSB)', clockState: false },
      
      { id: 'out_q0', type: GATE_TYPES.OUTPUT, x: 1140, y: 100, label: 'Q0 (LSB)' },
      { id: 'out_q1', type: GATE_TYPES.OUTPUT, x: 1140, y: 200, label: 'Q1' },
      { id: 'out_q2', type: GATE_TYPES.OUTPUT, x: 1140, y: 300, label: 'Q2 (MSB)' },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'vcc', toNodeId: 'ff0', toPortIndex: 0 },
      { id: 'c2', fromNodeId: 'clk', toNodeId: 'ff0', toPortIndex: 1 },
      { id: 'c3', fromNodeId: 'ff0', toNodeId: 'not0', toPortIndex: 0 },
      
      { id: 'c4', fromNodeId: 'not0', toNodeId: 'ff1', toPortIndex: 0 },
      { id: 'c5', fromNodeId: 'clk', toNodeId: 'ff1', toPortIndex: 1 },
      { id: 'c6', fromNodeId: 'ff1', toNodeId: 'not1', toPortIndex: 0 },
      
      { id: 'c7', fromNodeId: 'not0', toNodeId: 'and1', toPortIndex: 0 },
      { id: 'c8', fromNodeId: 'not1', toNodeId: 'and1', toPortIndex: 1 },
      
      { id: 'c9', fromNodeId: 'and1', toNodeId: 'ff2', toPortIndex: 0 },
      { id: 'c10', fromNodeId: 'clk', toNodeId: 'ff2', toPortIndex: 1 },
      
      { id: 'c11', fromNodeId: 'ff0', toNodeId: 'out_q0', toPortIndex: 0 },
      { id: 'c12', fromNodeId: 'ff1', toNodeId: 'out_q1', toPortIndex: 0 },
      { id: 'c13', fromNodeId: 'ff2', toNodeId: 'out_q2', toPortIndex: 0 },
    ]
  },
  sync_mod_n_counter: {
    nodes: [
      { id: 'vcc', type: GATE_TYPES.INPUT, x: 80, y: 120, value: true, label: 'VCC (High)' },
      { id: 'clk', type: GATE_TYPES.CLOCK, x: 80, y: 340, value: false, label: 'Master Clock (1Hz)' },
      
      { id: 'ff0', type: GATE_TYPES.JK_FLIP_FLOP, x: 300, y: 160, value: false, label: 'FF0 (Bit 0 LSB)', clockState: false },
      { id: 'ff1', type: GATE_TYPES.JK_FLIP_FLOP, x: 580, y: 160, value: false, label: 'FF1 (Bit 1)', clockState: false },
      { id: 'and_j2', type: GATE_TYPES.AND, x: 740, y: 330, value: false, label: 'AND (Q0·Q1)' },
      { id: 'ff2', type: GATE_TYPES.JK_FLIP_FLOP, x: 880, y: 160, value: false, label: 'FF2 (Bit 2 MSB)', clockState: false },
      { id: 'not_q2', type: GATE_TYPES.NOT, x: 580, y: 40, value: true, label: 'NOT Q2 (Q̅2)' },
      
      { id: 'out_q0', type: GATE_TYPES.OUTPUT, x: 1140, y: 100, label: 'Q0 (LSB)' },
      { id: 'out_q1', type: GATE_TYPES.OUTPUT, x: 1140, y: 200, label: 'Q1' },
      { id: 'out_q2', type: GATE_TYPES.OUTPUT, x: 1140, y: 300, label: 'Q2 (MSB)' },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'clk', toNodeId: 'ff0', toPortIndex: 2 },
      { id: 'c2', fromNodeId: 'clk', toNodeId: 'ff1', toPortIndex: 2 },
      { id: 'c3', fromNodeId: 'clk', toNodeId: 'ff2', toPortIndex: 2 },
      
      { id: 'c4', fromNodeId: 'ff2', toNodeId: 'not_q2', toPortIndex: 0 },
      { id: 'c5', fromNodeId: 'not_q2', toNodeId: 'ff0', toPortIndex: 0 },
      { id: 'c6', fromNodeId: 'vcc', toNodeId: 'ff0', toPortIndex: 1 },
      
      { id: 'c7', fromNodeId: 'ff0', toNodeId: 'ff1', toPortIndex: 0 },
      { id: 'c8', fromNodeId: 'ff0', toNodeId: 'ff1', toPortIndex: 1 },
      
      { id: 'c9', fromNodeId: 'ff0', toNodeId: 'and_j2', toPortIndex: 0 },
      { id: 'c10', fromNodeId: 'ff1', toNodeId: 'and_j2', toPortIndex: 1 },
      
      { id: 'c11', fromNodeId: 'and_j2', toNodeId: 'ff2', toPortIndex: 0 },
      { id: 'c12', fromNodeId: 'vcc', toNodeId: 'ff2', toPortIndex: 1 },
      
      { id: 'c13', fromNodeId: 'ff0', toNodeId: 'out_q0', toPortIndex: 0 },
      { id: 'c14', fromNodeId: 'ff1', toNodeId: 'out_q1', toPortIndex: 0 },
      { id: 'c15', fromNodeId: 'ff2', toNodeId: 'out_q2', toPortIndex: 0 },
    ]
  },
  async_bidirectional_counter: {
    nodes: [
      { id: 'mode_up', type: GATE_TYPES.INPUT, x: 80, y: 60, value: true, label: 'Mode (1=UP, 0=DOWN)' },
      { id: 'vcc', type: GATE_TYPES.INPUT, x: 80, y: 180, value: true, label: 'VCC (High)' },
      { id: 'clk', type: GATE_TYPES.CLOCK, x: 80, y: 300, value: false, label: 'Clock (1Hz)' },
      
      { id: 'ff0', type: GATE_TYPES.T_FLIP_FLOP, x: 260, y: 180, value: false, fallingEdge: true, label: 'FF0 (Bit 0 LSB)', clockState: false },
      { id: 'not0', type: GATE_TYPES.NOT, x: 420, y: 100, value: true, label: 'NOT Q0' },
      { id: 'mux0', type: GATE_TYPES.MUX_2TO1, x: 480, y: 260, value: false, label: 'Clock Select 1' },
      
      { id: 'ff1', type: GATE_TYPES.T_FLIP_FLOP, x: 640, y: 180, value: false, fallingEdge: true, label: 'FF1 (Bit 1)', clockState: false },
      { id: 'not1', type: GATE_TYPES.NOT, x: 800, y: 100, value: true, label: 'NOT Q1' },
      { id: 'mux1', type: GATE_TYPES.MUX_2TO1, x: 860, y: 260, value: false, label: 'Clock Select 2' },
      
      { id: 'ff2', type: GATE_TYPES.T_FLIP_FLOP, x: 1020, y: 180, value: false, fallingEdge: true, label: 'FF2 (Bit 2 MSB)', clockState: false },
      
      { id: 'out_q0', type: GATE_TYPES.OUTPUT, x: 1240, y: 100, label: 'Q0 (LSB)' },
      { id: 'out_q1', type: GATE_TYPES.OUTPUT, x: 1240, y: 200, label: 'Q1' },
      { id: 'out_q2', type: GATE_TYPES.OUTPUT, x: 1240, y: 300, label: 'Q2 (MSB)' },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'vcc', toNodeId: 'ff0', toPortIndex: 0 },
      { id: 'c2', fromNodeId: 'clk', toNodeId: 'ff0', toPortIndex: 1 },
      { id: 'c3', fromNodeId: 'ff0', toNodeId: 'not0', toPortIndex: 0 },
      
      { id: 'c4', fromNodeId: 'not0', toNodeId: 'mux0', toPortIndex: 0 },
      { id: 'c5', fromNodeId: 'ff0', toNodeId: 'mux0', toPortIndex: 1 },
      { id: 'c6', fromNodeId: 'mode_up', toNodeId: 'mux0', toPortIndex: 2 },
      
      { id: 'c7', fromNodeId: 'vcc', toNodeId: 'ff1', toPortIndex: 0 },
      { id: 'c8', fromNodeId: 'mux0', toNodeId: 'ff1', toPortIndex: 1 },
      { id: 'c9', fromNodeId: 'ff1', toNodeId: 'not1', toPortIndex: 0 },
      
      { id: 'c10', fromNodeId: 'not1', toNodeId: 'mux1', toPortIndex: 0 },
      { id: 'c11', fromNodeId: 'ff1', toNodeId: 'mux1', toPortIndex: 1 },
      { id: 'c12', fromNodeId: 'mode_up', toNodeId: 'mux1', toPortIndex: 2 },
      
      { id: 'c13', fromNodeId: 'vcc', toNodeId: 'ff2', toPortIndex: 0 },
      { id: 'c14', fromNodeId: 'mux1', toNodeId: 'ff2', toPortIndex: 1 },
      
      { id: 'c15', fromNodeId: 'ff0', toNodeId: 'out_q0', toPortIndex: 0 },
      { id: 'c16', fromNodeId: 'ff1', toNodeId: 'out_q1', toPortIndex: 0 },
      { id: 'c17', fromNodeId: 'ff2', toNodeId: 'out_q2', toPortIndex: 0 },
    ]
  },
  sync_bidirectional_counter: {
    nodes: [
      { id: 'mode_up', type: GATE_TYPES.INPUT, x: 80, y: 60, value: true, label: 'Mode (1=UP, 0=DOWN)' },
      { id: 'vcc', type: GATE_TYPES.INPUT, x: 80, y: 180, value: true, label: 'VCC (High)' },
      { id: 'clk', type: GATE_TYPES.CLOCK, x: 80, y: 300, value: false, label: 'Master Clock (1Hz)' },
      
      { id: 'ff0', type: GATE_TYPES.T_FLIP_FLOP, x: 260, y: 180, value: false, label: 'FF0 (Bit 0 LSB)', clockState: false },
      { id: 'not0', type: GATE_TYPES.NOT, x: 420, y: 100, value: true, label: 'NOT Q0' },
      { id: 'mux0', type: GATE_TYPES.MUX_2TO1, x: 460, y: 260, value: false, label: 'T1 MUX' },
      
      { id: 'ff1', type: GATE_TYPES.T_FLIP_FLOP, x: 620, y: 180, value: false, label: 'FF1 (Bit 1)', clockState: false },
      { id: 'not1', type: GATE_TYPES.NOT, x: 780, y: 100, value: true, label: 'NOT Q1' },
      
      { id: 'and_up', type: GATE_TYPES.AND, x: 820, y: 240, value: false, label: 'UP (Q0·Q1)' },
      { id: 'and_dn', type: GATE_TYPES.AND, x: 820, y: 370, value: true, label: 'DOWN (Q̅0·Q̅1)' },
      { id: 'mux1', type: GATE_TYPES.MUX_2TO1, x: 960, y: 280, value: false, label: 'T2 MUX' },
      
      { id: 'ff2', type: GATE_TYPES.T_FLIP_FLOP, x: 1060, y: 180, value: false, label: 'FF2 (Bit 2 MSB)', clockState: false },
      
      { id: 'out_q0', type: GATE_TYPES.OUTPUT, x: 1260, y: 100, label: 'Q0 (LSB)' },
      { id: 'out_q1', type: GATE_TYPES.OUTPUT, x: 1260, y: 200, label: 'Q1' },
      { id: 'out_q2', type: GATE_TYPES.OUTPUT, x: 1260, y: 300, label: 'Q2 (MSB)' },
    ],
    connections: [
      { id: 'c1', fromNodeId: 'clk', toNodeId: 'ff0', toPortIndex: 1 },
      { id: 'c2', fromNodeId: 'clk', toNodeId: 'ff1', toPortIndex: 1 },
      { id: 'c3', fromNodeId: 'clk', toNodeId: 'ff2', toPortIndex: 1 },
      
      { id: 'c4', fromNodeId: 'vcc', toNodeId: 'ff0', toPortIndex: 0 },
      { id: 'c5', fromNodeId: 'ff0', toNodeId: 'not0', toPortIndex: 0 },
      
      { id: 'c6', fromNodeId: 'not0', toNodeId: 'mux0', toPortIndex: 0 },
      { id: 'c7', fromNodeId: 'ff0', toNodeId: 'mux0', toPortIndex: 1 },
      { id: 'c8', fromNodeId: 'mode_up', toNodeId: 'mux0', toPortIndex: 2 },
      
      { id: 'c9', fromNodeId: 'mux0', toNodeId: 'ff1', toPortIndex: 0 },
      { id: 'c10', fromNodeId: 'ff1', toNodeId: 'not1', toPortIndex: 0 },
      
      { id: 'c11', fromNodeId: 'ff0', toNodeId: 'and_up', toPortIndex: 0 },
      { id: 'c12', fromNodeId: 'ff1', toNodeId: 'and_up', toPortIndex: 1 },
      
      { id: 'c13', fromNodeId: 'not0', toNodeId: 'and_dn', toPortIndex: 0 },
      { id: 'c14', fromNodeId: 'not1', toNodeId: 'and_dn', toPortIndex: 1 },
      
      { id: 'c15', fromNodeId: 'and_dn', toNodeId: 'mux1', toPortIndex: 0 },
      { id: 'c16', fromNodeId: 'and_up', toNodeId: 'mux1', toPortIndex: 1 },
      { id: 'c17', fromNodeId: 'mode_up', toNodeId: 'mux1', toPortIndex: 2 },
      
      { id: 'c18', fromNodeId: 'mux1', toNodeId: 'ff2', toPortIndex: 0 },
      
      { id: 'c19', fromNodeId: 'ff0', toNodeId: 'out_q0', toPortIndex: 0 },
      { id: 'c20', fromNodeId: 'ff1', toNodeId: 'out_q1', toPortIndex: 0 },
      { id: 'c21', fromNodeId: 'ff2', toNodeId: 'out_q2', toPortIndex: 0 },
    ]
  }
};

const CIRCUIT_FILE_FORMAT = 'logicraft-circuit';

function normalizeCircuitFile(circuit) {
  if (!circuit || typeof circuit !== 'object' || Array.isArray(circuit)) {
    throw new Error('This JSON does not contain a Logicraft circuit');
  }
  if (!circuit || circuit.format !== CIRCUIT_FILE_FORMAT || circuit.version !== 1) {
    throw new Error('This is not a supported Logicraft circuit file');
  }
  if (!Array.isArray(circuit.nodes) || !Array.isArray(circuit.connections)) {
    throw new Error('Circuit file is missing nodes or connections');
  }
  if (circuit.nodes.length === 0) {
    throw new Error('This file does not contain a circuit');
  }

  const validTypes = new Set(Object.values(GATE_TYPES));
  const nodeIds = new Set();
  const nodes = circuit.nodes.map((node) => {
    if (!node || typeof node !== 'object' || Array.isArray(node) || typeof node.id !== 'string' || !node.id.trim() || nodeIds.has(node.id) || !validTypes.has(node.type)) {
      throw new Error('Circuit contains an invalid node');
    }
    if (!Number.isFinite(node.x) || !Number.isFinite(node.y)) {
      throw new Error('Circuit contains an invalid node position');
    }
    nodeIds.add(node.id);
    return {
      ...node,
      x: Number(node.x),
      y: Number(node.y),
      value: Boolean(node.value),
      label: typeof node.label === 'string' ? node.label : node.type
    };
  });

  const connectionIds = new Set();
  const connections = circuit.connections.map((connection) => {
    if (
      !connection ||
      typeof connection !== 'object' ||
      Array.isArray(connection) ||
      typeof connection.id !== 'string' ||
      !connection.id.trim() ||
      connectionIds.has(connection.id) ||
      typeof connection.fromNodeId !== 'string' ||
      typeof connection.toNodeId !== 'string' ||
      !nodeIds.has(connection.fromNodeId) ||
      !nodeIds.has(connection.toNodeId) ||
      !Number.isInteger(connection.toPortIndex) ||
      connection.toPortIndex < 0 ||
      connection.toPortIndex >= getInputPortsCount(nodes.find(node => node.id === connection.toNodeId).type)
    ) {
      throw new Error('Circuit contains an invalid connection');
    }
    connectionIds.add(connection.id);
    return {
      ...connection,
      fromPortIndex: Number.isInteger(connection.fromPortIndex) ? connection.fromPortIndex : 0
    };
  });

  return { nodes, connections };
}

export const LogicGatesLab = () => {
  const { setActiveTab, selectedCircuitPreset, setSelectedCircuitPreset } = useHub();
  const [nodes, setNodes] = useState([]);
  const [connections, setConnections] = useState([]);
  const [draggingNodeId, setDraggingNodeId] = useState(null);
  const [draggingNodeOutside, setDraggingNodeOutside] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [draggingWire, setDraggingWire] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [currentPreset, setCurrentPreset] = useState('empty');
  const [toast, setToast] = useState(null);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showTruthTable, setShowTruthTable] = useState(true);
  const [challengeStep, setChallengeStep] = useState('predict');
  const [challengePrediction, setChallengePrediction] = useState(null);
  const [challengeFeedback, setChallengeFeedback] = useState('');
  const [challengeComplete, setChallengeComplete] = useState(false);
  const [isChallengeOpen, setIsChallengeOpen] = useState(false);
  const [isChallengeVisible, setIsChallengeVisible] = useState(true);
  const validationIssues = validateCircuit(nodes, connections);
  const [history, setHistory] = useState({ past: [], future: [] });
  const currentCircuitRef = useRef({ nodes, connections, currentPreset });
  const dragStartSnapshotRef = useRef(null);

  useEffect(() => {
    currentCircuitRef.current = { nodes, connections, currentPreset };
  }, [nodes, connections, currentPreset]);

  // Auto-load preset when coming from digital electronics study page
  useEffect(() => {
    if (selectedCircuitPreset && PRESETS[selectedCircuitPreset]) {
      handleLoadPreset(selectedCircuitPreset);
      setSelectedCircuitPreset(null);
    }
  }, [selectedCircuitPreset]);

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const createSnapshot = () => clone(currentCircuitRef.current);
  const recordHistory = (snapshot = createSnapshot()) => {
    setHistory(prev => ({ past: [...prev.past, snapshot], future: [] }));
  };

  const handleUndo = () => {
    setHistory(prev => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      setNodes(previous.nodes);
      setConnections(previous.connections);
      setCurrentPreset(previous.currentPreset);
      return { past: prev.past.slice(0, -1), future: [createSnapshot(), ...prev.future] };
    });
  };

  const handleRedo = () => {
    setHistory(prev => {
      if (prev.future.length === 0) return prev;
      const next = prev.future[0];
      setNodes(next.nodes);
      setConnections(next.connections);
      setCurrentPreset(next.currentPreset);
      return { past: [...prev.past, createSnapshot()], future: prev.future.slice(1) };
    });
  };

  useEffect(() => {
    const handleHistoryShortcut = (event) => {
      if (!(event.ctrlKey || event.metaKey) || ['INPUT', 'TEXTAREA'].includes(event.target.tagName)) return;
      if (event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) handleRedo();
        else handleUndo();
      } else if (event.key.toLowerCase() === 'y') {
        event.preventDefault();
        handleRedo();
      }
    };

    document.addEventListener('keydown', handleHistoryShortcut);
    return () => document.removeEventListener('keydown', handleHistoryShortcut);
  }, [history.past.length, history.future.length]);

  // Run simulation whenever nodes toggle or connections change
  useEffect(() => {
    if (nodes.length > 0) {
      const simulated = simulateCircuit(nodes, connections);
      const hasChanged = simulated.some((simNode, i) => {
        const origNode = nodes[i];
        if (!origNode) return true;
        if (simNode.value !== origNode.value) return true;
        if (!origNode.inputs || simNode.inputs.some((val, idx) => val !== origNode.inputs[idx])) return true;
        return false;
      });

      if (hasChanged) {
        setNodes(simulated);
      }
    }
  }, [connections, nodes]);

  // Clocks advance the circuit at a steady 1 Hz cadence.
  useEffect(() => {
    const clockTimer = setInterval(() => {
      setNodes(prev => {
        if (!prev.some(node => node.type === GATE_TYPES.CLOCK)) return prev;

        const nextNodes = prev.map(node => (
          node.type === GATE_TYPES.CLOCK
            ? { ...node, value: !node.value }
            : node
        ));
        return simulateCircuit(nextNodes, connections);
      });
    }, 500);

    return () => clearInterval(clockTimer);
  }, [connections]);

  const showToast = (message, kind = 'success') => {
    setToast({ message, kind });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // 1. Dragging Node on Canvas Functions
  const handleNodeMouseDown = (e, nodeId, mouseX, mouseY) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;

    if (Number.isFinite(mouseX) && Number.isFinite(mouseY)) {
      dragStartSnapshotRef.current = createSnapshot();
      setDraggingNodeId(nodeId);
      setDraggingNodeOutside(false);
      setDragOffset({
        x: mouseX - node.x,
        y: mouseY - node.y
      });
    }
  };

  const handleCanvasMouseMove = (e, x, y, isOutsideMat = false) => {
    setMousePos({ x, y });
    setDraggingNodeOutside(Boolean(draggingNodeId && isOutsideMat));

    if (draggingNodeId) {
      setNodes(prev => prev.map(node => {
        if (node.id === draggingNodeId) {
          return {
            ...node,
            x: x - dragOffset.x,
            y: y - dragOffset.y
          };
        }
        return node;
      }));
    }
  };

  const handleCanvasMouseUp = (e, isOutsideMat = false) => {
    if (draggingNodeId) {
      recordHistory(dragStartSnapshotRef.current || createSnapshot());
      if (isOutsideMat || draggingNodeOutside) {
        handleDeleteNode(draggingNodeId, false);
      }
    }
    dragStartSnapshotRef.current = null;
    setDraggingNodeId(null);
    setDraggingNodeOutside(false);

    // If wire was started via a click (< 250ms), KEEP it in click-to-connect mode.
    // If the user was holding/dragging (> 250ms) and released on empty canvas, cancel the wire.
    if (draggingWire) {
      const elapsed = Date.now() - (draggingWire.startTime || 0);
      if (elapsed > 250) {
        setDraggingWire(null);
      }
    }
  };

  // 2. Drag & Drop creation from Sidebar
  const handleCanvasDragOver = (e) => {
    e.preventDefault();
  };

  const handleCanvasDrop = (e, x, y) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/react-flow-gate-type');
    
    if (type) {
      recordHistory();
      const id = `${type.toLowerCase()}_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
      const sameTypeCount = nodes.filter(n => n.type === type).length;
      const label = `${type} ${sameTypeCount + 1}`;
      
      const newNode = {
        id,
        type,
        x: x - 70,
        y: y - 45,
        value: false,
        label,
        inputs: []
      };

      const updatedNodes = [...nodes, newNode];
      const simulatedNodes = simulateCircuit(updatedNodes, connections);
      setNodes(simulatedNodes);
      showToast(`Added ${type} component to workspace`);
    }
  };

  const handleAddNodeFromSidebar = (type) => {
    recordHistory();
    const sameTypeCount = nodes.filter(n => n.type === type).length;
    const column = nodes.length % 3;
    const row = Math.floor(nodes.length / 3);
    const id = `${type.toLowerCase()}_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    const newNode = {
      id,
      type,
      x: 90 + column * 190,
      y: 90 + row * 130,
      value: false,
      label: `${type} ${sameTypeCount + 1}`,
      inputs: []
    };

    setNodes(simulateCircuit([...nodes, newNode], connections));
    showToast(`Added ${type} component to workspace`);
  };

  const handleAddNodeAtPosition = (type, clientX, clientY) => {
    const zoomLayerEl = document.querySelector('.canvas-zoom-layer');
    if (!zoomLayerEl) {
      handleAddNodeFromSidebar(type);
      return;
    }
    const rect = zoomLayerEl.getBoundingClientRect();
    const zoom = (rect.width / (zoomLayerEl.offsetWidth || 1)) || 1;
    const x = (clientX - rect.left) / zoom - 70;
    const y = (clientY - rect.top) / zoom - 45;

    const id = `${type.toLowerCase()}_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    const sameTypeCount = nodes.filter(n => n.type === type).length;
    const label = `${type} ${sameTypeCount + 1}`;

    const newNode = {
      id,
      type,
      x: Math.max(20, Math.round(x)),
      y: Math.max(20, Math.round(y)),
      value: false,
      label,
      inputs: []
    };

    recordHistory();
    const updatedNodes = [...nodes, newNode];
    const simulatedNodes = simulateCircuit(updatedNodes, connections);
    setNodes(simulatedNodes);
    showToast(`Added ${type} component to workspace`);
  };

  // 3. Inputs Interactive Toggling
  const handleToggleInput = (nodeId) => {
    recordHistory();
    setNodes(prev => {
      const updated = prev.map(node => {
        if (node.id === nodeId && node.type === GATE_TYPES.INPUT) {
          return { ...node, value: !node.value };
        }
        return node;
      });
      return simulateCircuit(updated, connections);
    });
  };

  const handleToggleEdge = (nodeId) => {
    recordHistory();
    setNodes(prev => {
      let toggledLabel = '';
      let isFalling = false;
      const updated = prev.map(node => {
        if (
          node.id === nodeId &&
          [
            GATE_TYPES.D_FLIP_FLOP,
            GATE_TYPES.T_FLIP_FLOP,
            GATE_TYPES.JK_FLIP_FLOP,
            GATE_TYPES.SR_FLIP_FLOP
          ].includes(node.type)
        ) {
          isFalling = !node.fallingEdge;
          toggledLabel = node.label || node.type;
          return { ...node, fallingEdge: isFalling };
        }
        return node;
      });
      if (toggledLabel) {
        showToast(`${toggledLabel}: switched to ${isFalling ? 'Falling-Edge (CLK ↓)' : 'Rising-Edge (CLK ↑)'}`);
      }
      return simulateCircuit(updated, connections);
    });
  };

  // 4. Node Deletion
  const handleDeleteNode = (nodeId, shouldRecord = true) => {
    const deletedNode = nodes.find(n => n.id === nodeId);
    if (deletedNode && shouldRecord) recordHistory();
    const filteredNodes = nodes.filter(node => node.id !== nodeId);
    const filteredConnections = connections.filter(
      conn => conn.fromNodeId !== nodeId && conn.toNodeId !== nodeId
    );

    setNodes(simulateCircuit(filteredNodes, filteredConnections));
    setConnections(filteredConnections);
    
    if (deletedNode) {
      showToast(`Removed ${deletedNode.label}`);
    }
  };

  // 5. Connection Wiring Functions
  const handleStartConnection = (e, fromNodeId, fromPortIndex = 0) => {
    const fromNode = nodes.find(n => n.id === fromNodeId);
    if (fromNode) {
      const p1 = getPortCoordinates(fromNode, 'output', fromPortIndex);
      setMousePos({ x: p1.x, y: p1.y });
      setDraggingWire({
        fromNodeId,
        fromPortIndex,
        startX: p1.x,
        startY: p1.y,
        startTime: Date.now()
      });
    }
  };

  const handleCancelWire = () => {
    setDraggingWire(null);
  };

  const handleCompleteConnection = (toNodeId, toPortIndex) => {
    if (draggingWire) {
      const { fromNodeId, fromPortIndex = 0 } = draggingWire;

      if (fromNodeId === toNodeId) {
        setDraggingWire(null);
        return;
      }

      const activeConnections = connections.filter(
        conn => !(conn.toNodeId === toNodeId && conn.toPortIndex === toPortIndex)
      );

      const newConnection = {
        id: `c_${fromNodeId}_p${fromPortIndex}_to_${toNodeId}_p${toPortIndex}`,
        fromNodeId,
        fromPortIndex,
        toNodeId,
        toPortIndex
      };

      const updatedConnections = [...activeConnections, newConnection];
      recordHistory();
      setConnections(updatedConnections);
      
      const simulated = simulateCircuit(nodes, updatedConnections);
      setNodes(simulated);

      setDraggingWire(null);
    }
  };

  const handleDeleteConnection = (connId) => {
    recordHistory();
    const updatedConnections = connections.filter(conn => conn.id !== connId);
    setConnections(updatedConnections);
    
    const simulated = simulateCircuit(nodes, updatedConnections);
    setNodes(simulated);
    showToast('Deleted connection wire');
  };

  // 6. Toolbar Controllers
  const handleClear = () => {
    if (nodes.length > 0 || connections.length > 0) recordHistory();
    setNodes([]);
    setConnections([]);
    setCurrentPreset('empty');
    showToast('Workspace cleared');
  };

  const handleLoadPreset = (presetName) => {
    const preset = PRESETS[presetName];
    if (preset) {
      recordHistory();
      const presetNodes = JSON.parse(JSON.stringify(preset.nodes));
      const presetConns = JSON.parse(JSON.stringify(preset.connections));
      
      const simulatedNodes = simulateCircuit(presetNodes, presetConns);
      
      setNodes(simulatedNodes);
      setConnections(presetConns);
      setCurrentPreset(presetName);
      if (presetName === 'basic_gates') {
        setChallengeStep('predict');
        setChallengePrediction(null);
        setChallengeFeedback('');
        setChallengeComplete(false);
      }
      
      if (presetName !== 'empty') {
        const formattedName = presetName.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        showToast(`Loaded ${formattedName}`);
      }
    }
  };

  const inputA = nodes.find(node => node.id === 'in_a');
  const inputB = nodes.find(node => node.id === 'in_b');
  const andOutput = nodes.find(node => node.id === 'out_and');

  const handleCheckCircuitPrediction = () => {
    const actualNodes = simulateCircuit(nodes, connections);
    const actualOutput = actualNodes.find(node => node.id === 'out_and')?.value;
    if (typeof actualOutput !== 'boolean') {
      setChallengeFeedback('The AND output is not available yet. Reload the Basic Gates preset and try again.');
      return;
    }

    const expectedOutput = Boolean(inputA?.value && inputB?.value);
    setChallengeFeedback(
      challengePrediction === Number(actualOutput)
        ? `Your prediction matches. With A=${Number(Boolean(inputA?.value))} and B=${Number(Boolean(inputB?.value))}, AND outputs ${Number(actualOutput)} because both inputs must be 1.`
        : `The simulator shows ${Number(actualOutput)}. With A=${Number(Boolean(inputA?.value))} and B=${Number(Boolean(inputB?.value))}, AND outputs ${Number(expectedOutput)} because both inputs must be 1.`
    );
    setChallengeStep('inspect');
  };

  const handleChangeChallengeInput = () => {
    if (inputB && !inputB.value) handleToggleInput('in_b');
    setChallengeStep('observe');
    setChallengeFeedback('Input B is now 1. Watch the AND output on the canvas, then check what changed.');
  };

  const handleCheckChangedCircuit = () => {
    const expectedOutput = Boolean(inputA?.value && inputB?.value);
    if (inputB?.value && andOutput?.value === expectedOutput) {
      setChallengeComplete(true);
      setChallengeStep('complete');
      setChallengeFeedback(`Nice work: changing B to 1 made the AND output ${Number(Boolean(andOutput.value))} for the current inputs. You predicted, tested, and explained the circuit.`);
      try { localStorage.setItem('signalschool-digital-circuit-challenge-v1', 'complete'); } catch { /* Challenge feedback still works without storage. */ }
      return;
    }

    setChallengeFeedback(!inputB?.value
      ? 'Input B is still 0. Set it to 1 on the canvas, then check the result again.'
      : `The current output is ${Number(Boolean(andOutput?.value))}, but the AND rule predicts ${Number(expectedOutput)}. Inspect the wires between the inputs, gate, and output.`);
  };

  const handleSaveCircuit = () => {
    if (nodes.length === 0) {
      showToast('Add at least one gate before saving', 'error');
      return;
    }
    const circuit = {
      format: CIRCUIT_FILE_FORMAT,
      version: 1,
      savedAt: new Date().toISOString(),
      nodes,
      connections
    };
    const blob = new Blob([JSON.stringify(circuit, null, 2)], { type: 'application/json' });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = 'logicraft-circuit.json';
    link.click();
    URL.revokeObjectURL(downloadUrl);
    showToast('Circuit saved to your device');
  };

  const handleLoadCircuit = (circuit, fileName) => {
    try {
      recordHistory();
      const normalizedCircuit = normalizeCircuitFile(circuit);
      setNodes(simulateCircuit(normalizedCircuit.nodes, normalizedCircuit.connections));
      setConnections(normalizedCircuit.connections);
      setCurrentPreset(fileName);
      showToast(`Loaded ${fileName}`);
    } catch (error) {
      showToast(error.message || 'Could not load circuit', 'error');
    }
  };

  return (
    <div className="app-container">
      <Toolbar 
        onClear={handleClear} 
        onLoadPreset={handleLoadPreset}
        currentPreset={currentPreset}
        onSaveCircuit={handleSaveCircuit}
        canSaveCircuit={nodes.length > 0}
        onLoadCircuit={handleLoadCircuit}
        onCircuitError={(message) => showToast(message, 'error')}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        challengeOpen={isChallengeVisible && isChallengeOpen}
        onToggleChallenge={() => {
          if (!isChallengeVisible) {
            setIsChallengeVisible(true);
            setIsChallengeOpen(true);
          } else {
            setIsChallengeOpen(open => !open);
          }
        }}
      />
      {isChallengeVisible && <GuidedChallengeCard
          dark
          placement="bottom-right"
          bottomOffset={76}
          expanded={isChallengeOpen}
          onDismiss={() => { setIsChallengeVisible(false); setIsChallengeOpen(false); }}
          eyebrow="LOGIC NOTE · 01"
          title={currentPreset !== 'basic_gates' ? 'Try a guided AND-gate challenge.' : challengeStep === 'complete' ? 'A one-bit decision, made visible.' : challengeStep === 'predict' ? 'Predict the AND output.' : challengeStep === 'inspect' ? 'Now change one input.' : 'Read the result.'}
          description={currentPreset !== 'basic_gates' ? 'Load the Basic Gates Demo to predict and test a simple logic gate. Your current circuit stays as it is until you choose to load the demo.' : challengeStep === 'predict' ? 'Look at the two live inputs on the board. Make your call before checking the circuit.' : challengeStep === 'inspect' ? 'Your prediction is checked. Change B and watch the output follow.' : challengeStep === 'observe' ? 'Compare the new output with the input values, then explain the gate’s rule.' : 'You predicted, tested, and explained a real circuit.'}
          step={challengeStep === 'predict' ? 1 : challengeStep === 'inspect' ? 2 : challengeStep === 'observe' ? 3 : 4}
          steps={['Predict', 'Change', 'Explain']}
        >
          {currentPreset !== 'basic_gates' ? <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-md text-xs leading-5 text-slate-300">This exercise uses two inputs and one AND gate. Loading the demo is a separate, explicit action.</p>
            <button type="button" onClick={() => handleLoadPreset('basic_gates')} className="inline-flex items-center gap-1.5 rounded-full bg-[#347f7a] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#286662]">Load Basic Gates Demo <ArrowRight size={13} /></button>
          </div> : <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="min-w-[72px] rounded-xl border border-white/10 bg-[#111b29] px-3 py-2 text-center">
                <span className="block font-mono text-[9px] font-bold uppercase tracking-wider text-slate-400">Input A</span>
                <strong className="mt-0.5 block font-display text-2xl leading-none text-white">{Number(Boolean(inputA?.value))}</strong>
              </div>
              <span className="font-display text-xl italic text-slate-400">and</span>
              <div className="min-w-[72px] rounded-xl border border-white/10 bg-[#111b29] px-3 py-2 text-center">
                <span className="block font-mono text-[9px] font-bold uppercase tracking-wider text-slate-400">Input B</span>
                <strong className="mt-0.5 block font-display text-2xl leading-none text-white">{Number(Boolean(inputB?.value))}</strong>
              </div>
              <ArrowRight size={16} className="text-teal-300" />
              <div className="min-w-[72px] rounded-xl border border-teal-300/20 bg-teal-300/10 px-3 py-2 text-center">
                <span className="block font-mono text-[9px] font-bold uppercase tracking-wider text-teal-200">AND Out</span>
                <strong className="mt-0.5 block font-display text-2xl leading-none text-white">{Number(Boolean(andOutput?.value))}</strong>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {challengeStep === 'predict' && <>
                {[0, 1].map(value => (
                  <button key={value} type="button" aria-pressed={challengePrediction === value} onClick={() => setChallengePrediction(value)} className={`h-10 w-10 rounded-xl border font-display text-xl font-bold transition-all ${challengePrediction === value ? 'border-teal-300 bg-[#347f7a] text-white shadow-sm' : 'border-white/10 bg-[#111b29] text-slate-100 hover:-translate-y-0.5 hover:border-teal-300/60'}`}>{value}</button>
                ))}
                <button type="button" disabled={challengePrediction === null} onClick={handleCheckCircuitPrediction} className="inline-flex items-center gap-1.5 rounded-full bg-[#347f7a] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#286662] disabled:cursor-not-allowed disabled:opacity-45">Check my prediction <ArrowRight size={13} /></button>
              </>}
              {challengeStep === 'inspect' && <button type="button" onClick={handleChangeChallengeInput} className="inline-flex items-center gap-1.5 rounded-full bg-[#347f7a] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#286662]">Set B to 1 <ArrowRight size={13} /></button>}
              {challengeStep === 'observe' && <button type="button" onClick={handleCheckChangedCircuit} className="inline-flex items-center gap-1.5 rounded-full bg-[#347f7a] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#286662]">Check what changed <ArrowRight size={13} /></button>}
              {challengeStep === 'complete' && <button type="button" onClick={() => handleLoadPreset('basic_gates')} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#111b29] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:border-teal-300/50"><RotateCcw size={13} /> Try again</button>}
            </div>
          </div>
          {challengeFeedback && <p className={`mt-3 border-t border-white/10 pt-2.5 text-xs leading-5 ${challengeStep === 'complete' ? 'text-teal-200' : 'text-slate-300'}`}>{challengeFeedback}</p>}
          </div>}
      </GuidedChallengeCard>}
      <div className="workspace-container" style={{ height: 'auto', minHeight: 0 }}>
        <Sidebar
          onAddNode={handleAddNodeFromSidebar}
          onAddNodeAtPosition={handleAddNodeAtPosition}
          showShortcuts={showShortcuts}
          onHelpClick={() => setShowShortcuts(prev => !prev)}
          showTruthTable={showTruthTable}
          onToggleTruthTable={() => setShowTruthTable(prev => !prev)}
          validationIssues={validationIssues}
          hasCircuit={nodes.length > 0}
        />
        <Canvas
          nodes={nodes}
          connections={connections}
          draggingNodeId={draggingNodeId}
          draggingNodeOutside={draggingNodeOutside}
          showShortcuts={showShortcuts}
          draggingWire={draggingWire}
          mousePos={mousePos}
          onNodeMouseDown={handleNodeMouseDown}
          onToggleInput={handleToggleInput}
          onToggleEdge={handleToggleEdge}
          onDeleteNode={handleDeleteNode}
          onStartConnection={handleStartConnection}
          onCompleteConnection={handleCompleteConnection}
          onDeleteConnection={handleDeleteConnection}
          onCanvasDrop={handleCanvasDrop}
          onCanvasDragOver={handleCanvasDragOver}
          onCanvasMouseMove={handleCanvasMouseMove}
          onCanvasMouseUp={handleCanvasMouseUp}
          showTruthTable={showTruthTable}
          validationIssues={validationIssues}
          onCloseShortcuts={() => setShowShortcuts(false)}
          onCancelWire={handleCancelWire}
        />
      </div>

      {/* Floating interactive toast */}
      {toast && (
        <div className={`toast ${toast.kind === 'error' ? 'toast-error' : ''}`} role={toast.kind === 'error' ? 'alert' : 'status'} aria-live="assertive">
          {toast.kind === 'error' ? (
            <XCircle size={16} className="toast-error-icon" />
          ) : (
            <CheckCircle2 size={16} className="toast-success-icon" />
          )}
          <span className="toast-message">{toast.message}</span>
        </div>
      )}
    </div>
  );
};
