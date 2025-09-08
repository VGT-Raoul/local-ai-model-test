export function normalize2DArray(data: number[][]): { normalized: number[][], min: number[], max: number[] } {
  const numFeatures = data[0].length;
  const min = Array(numFeatures).fill(Infinity);
  const max = Array(numFeatures).fill(-Infinity);

  // Find min and max for each feature
  data.forEach(row => {
    row.forEach((value, j) => {
      if (value < min[j]) min[j] = value;
      if (value > max[j]) max[j] = value;
    });
  });

  // Normalize
  const normalized = data.map(row =>
    row.map((value, j) =>
      (max[j] - min[j]) === 0 ? 0 : (value - min[j]) / (max[j] - min[j])
    )
  );

  return { normalized, min, max };
}

export function normalize1DArray(data: number[]): { normalized: number[], min: number, max: number } {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const normalized = data.map(value =>
    (max - min) === 0 ? 0 : (value - min) / (max - min)
  );
  return { normalized, min, max };
}