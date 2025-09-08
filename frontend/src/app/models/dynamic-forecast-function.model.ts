
export class DynamicForecastingFunction {
  id?: string;
  label: string;                              // Function name e.g. 'Power production forecast'
  series: DynamicForecastingFunctionSeries[]; // An array of datapoint arrays

  public constructor(init: Partial<DynamicForecastingFunction>) {
    Object.assign(this, init);

    this.label = init?.label ? init.label : '';
    this.series = init?.series ? init.series : [];
  }
}

export class DynamicForecastingFunctionSeries {
  id: string;
  label: string;                                           // Series label e.g. Temperature
  unit: string;                                            // Einheit der dataPoints
  dataPoints: DynamicForecastFunctionSeriesDataPoint[];    // An array of datapoints
  isTarget?: boolean                                         // If this series should be as training target for the model

  public constructor(init: Partial<DynamicForecastingFunctionSeries>) {
    Object.assign(this, init);
    this.id = init?.id ? init.id : 'default-uid';
    this.label = init?.label ? init.label : '';
    this.unit = init?.unit ? init.unit : '';
    this.dataPoints = init?.dataPoints ? init.dataPoints : [];
  }
}


export class DynamicForecastFunctionSeriesDataPoint {
  timestamp: string = new Date().toISOString();
  value: number = 0;

  public constructor(init: Partial<DynamicForecastFunctionSeriesDataPoint>) {
    Object.assign(this, init);
  }
}


export enum DynamicForecastingFunctionError {
  ForecastingFunctionSeriesUpdateFailed = 'ForecastingFunctionSeriesUpdateFailed'
}