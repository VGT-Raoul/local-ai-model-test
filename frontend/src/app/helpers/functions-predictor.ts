import * as tf from '@tensorflow/tfjs';
import { normalize1DArray, normalize2DArray } from './normalization.helper';
import { DynamicForecastingFunction } from '../models/dynamic-forecast-function.model';

// Import @tensorflow/tfjs-core
import * as tfCore from '@tensorflow/tfjs-core';
// Adds the WebGL backend to the global backend registry.
import '@tensorflow/tfjs-backend-webgl';

export class FunctionPredictor {

  private model?: tf.Sequential;

  private xs = tf.tensor2d([1, 2, 3, 4, 5, 6, 7, 8, 9, -1, -3, -5, -7], [13, 1]);
  private ys = tf.tensor2d(
    [1, 3, 5, 7, 9, 11, 13, 15, 17, -1, -5, -9, -13],
    [13, 1]
  );

  public async forecast(forecastingFunction: DynamicForecastingFunction, updateCallback: (percentage: number) => void, batchSize: number = 4, epochs: number = 120): Promise<void> {

    await tf.setBackend('webgl');
    await tf.ready();
  
    console.log(tf.getBackend());

    this.model = this.createModel([forecastingFunction.series.length - 1]);

    const targetIndex = forecastingFunction.series.findIndex(s => s.isTarget);
    const numFeatures = forecastingFunction.series.length - 1;
    const numSamples = forecastingFunction.series[0].dataPoints.length;

    let trainXArray: number[][] = [];
    let trainYArray: number[] = [];

    for (let i = 0; i < numSamples; i++) {
      let features: number[] = [];
      for (let j = 0; j < forecastingFunction.series.length; j++) {
        // Series with isTarget:false are input
        if (j !== targetIndex) {
          features.push(forecastingFunction.series[j].dataPoints[i].value);
        }
      }
      trainXArray.push(features);

      // Target value from the target series
      trainYArray.push(forecastingFunction.series[targetIndex].dataPoints[i].value);
    }
    console.log(trainXArray, trainYArray);


    // Normalize training data
    const normalizedTrainX = normalize2DArray(trainXArray).normalized;
    const normalizedTrainY = normalize1DArray(trainYArray).normalized;


    const trainX = tf.tensor2d(normalizedTrainX, [numSamples, numFeatures]);
    const trainY = tf.tensor2d(normalizedTrainY, [numSamples, 1]);

    console.log("Training start");
    await this.trainModel(this.model, trainX, trainY, batchSize, epochs, updateCallback);
    console.log("Training end");
    updateCallback(-1);

    console.log("Prediction start");
    const input = [24, 108];
    const res = await this.predict(input);
    console.log(`Prediction for ${input}: ${res}`);
  }

  private createModel(inputShape: tf.Shape) {
    const model = tf.sequential();
    model.add(tf.layers.dense({ units: 5, inputShape: inputShape, activation: "relu" }));
    model.add(tf.layers.dense({ units: 1 }));
    return model;
  }

  private async trainModel(model: tf.LayersModel, inputs: tf.Tensor2D, labels: tf.Tensor2D, batchSize: number, epochs: number, updateCallback: (percentage: number) => void): Promise<void> {
    // Prepare the model for training.
    updateCallback(0);

    model.compile({
      optimizer: tf.train.adam(),
      loss: tf.losses.meanSquaredError,
      metrics: ["mse"],
    });

    await model.fit(inputs, labels, {
      batchSize: batchSize,
      epochs: epochs,
      shuffle: true,
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          console.log(`Epoch ${epoch}:`, logs);
          updateCallback(Math.round(((epoch + 1) / epochs) * 100));
        }
      }
    });

    await model.save('downloads://my-trained-model');
  }

  private async predict(input: number[]): Promise<number> {
    let pred = this.model?.predict(tf.tensor2d([input], [1, input.length]));
    if (Array.isArray(pred)) {
      pred = pred[0];
    }

    const res: any = await (pred as tf.Tensor).array()
    return res[0][0].toFixed(4);
  }

}