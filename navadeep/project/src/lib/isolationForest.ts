import type { TimeSeriesPoint } from './types';

export interface IsolationForestResult {
  scores: number[];
  anomalies: TimeSeriesPoint[];
  threshold: number;
  anomalyCount: number;
}

export interface IsolationTree {
  splitFeature: number;
  splitValue: number;
  left: IsolationTree | null;
  right: IsolationTree | null;
  size: number;
  isLeaf: boolean;
}

export interface AnomalyScore {
  index: number;
  score: number;
  value: number;
  timestamp: number;
}

const SAMPLE_SIZE = 256;
const MAX_DEPTH = 8;

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildTree(data: number[][], depth: number): IsolationTree {
  const n = data.length;
  if (depth >= MAX_DEPTH || n <= 1) {
    return { splitFeature: -1, splitValue: 0, left: null, right: null, size: n, isLeaf: true };
  }
  const dim = data[0].length;
  const feature = Math.floor(Math.random() * dim);
  const values = data.map((d) => d[feature]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (min === max) {
    return { splitFeature: -1, splitValue: 0, left: null, right: null, size: n, isLeaf: true };
  }
  const splitValue = min + Math.random() * (max - min);
  const leftData = data.filter((d) => d[feature] < splitValue);
  const rightData = data.filter((d) => d[feature] >= splitValue);
  if (leftData.length === 0 || rightData.length === 0) {
    return { splitFeature: -1, splitValue: 0, left: null, right: null, size: n, isLeaf: true };
  }
  return {
    splitFeature: feature,
    splitValue,
    left: buildTree(leftData, depth + 1),
    right: buildTree(rightData, depth + 1),
    size: n,
    isLeaf: false,
  };
}

function pathLength(point: number[], tree: IsolationTree, depth: number): number {
  if (tree.isLeaf || tree.left === null || tree.right === null) {
    const remaining = tree.size;
    return depth + cFactor(remaining);
  }
  if (point[tree.splitFeature] < tree.splitValue) {
    return pathLength(point, tree.left, depth + 1);
  }
  return pathLength(point, tree.right, depth + 1);
}

function cFactor(n: number): number {
  if (n <= 1) return 0;
  if (n === 2) return 1;
  return 2 * (Math.log(n - 1) + 0.5772156649) - (2 * (n - 1)) / n;
}

export class IsolationForest {
  private trees: IsolationTree[] = [];
  private numTrees: number;
  private sampleSize: number;

  constructor(numTrees = 100, sampleSize = SAMPLE_SIZE) {
    this.numTrees = numTrees;
    this.sampleSize = sampleSize;
  }

  fit(data: number[][]): void {
    this.trees = [];
    const n = data.length;
    const effectiveSampleSize = Math.min(this.sampleSize, n);
    for (let i = 0; i < this.numTrees; i++) {
      const sample: number[][] = [];
      for (let j = 0; j < effectiveSampleSize; j++) {
        sample.push(randomChoice(data));
      }
      this.trees.push(buildTree(sample, 0));
    }
  }

  anomalyScore(point: number[]): number {
    if (this.trees.length === 0) return 1;
    let totalPath = 0;
    for (const tree of this.trees) {
      totalPath += pathLength(point, tree, 0);
    }
    const avgPath = totalPath / this.trees.length;
    const cN = cFactor(Math.min(this.sampleSize, 10000));
    return Math.pow(2, -(avgPath / cN));
  }

  scoreAll(data: number[][]): number[] {
    return data.map((d) => this.anomalyScore(d));
  }

  detect(points: TimeSeriesPoint[], threshold = 0.65): IsolationForestResult {
    const data = points.map((p) => [p.value]);
    this.fit(data);
    const scores = this.scoreAll(data);
    const anomalies = points.filter((_, i) => scores[i] >= threshold);
    return {
      scores,
      anomalies,
      threshold,
      anomalyCount: anomalies.length,
    };
  }
}

export function detectAnomalies(
  points: TimeSeriesPoint[],
  threshold = 0.65,
): IsolationForestResult {
  const forest = new IsolationForest(100, Math.min(256, points.length));
  return forest.detect(points, threshold);
}

export function generateAnomalyScores(
  values: number[],
  windowSize = 20,
): { scores: number[]; threshold: number } {
  const points: TimeSeriesPoint[] = values.map((v, i) => ({
    timestamp: i,
    value: v,
  }));
  const result = detectAnomalies(points, 0.65);
  return { scores: result.scores, threshold: result.threshold };
}

export interface AnomalyBand {
  upper: number[];
  lower: number[];
  mean: number;
  stdDev: number;
}

export function computeAnomalyBand(values: number[], sensitivity = 2.5): AnomalyBand {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  const upper = values.map(() => mean + sensitivity * stdDev);
  const lower = values.map(() => mean - sensitivity * stdDev);
  return { upper, lower, mean, stdDev };
}
