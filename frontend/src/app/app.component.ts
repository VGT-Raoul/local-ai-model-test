import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FunctionPredictor } from './helpers/functions-predictor';
import * as TestFunctionData from './data/dynamic-forecast-function-test-data.json'
import { DynamicForecastingFunction } from './models/dynamic-forecast-function.model';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'frontend';

  // Helpers
  private functionPredictor = new FunctionPredictor();

  ngOnInit(): void {

    const forecastingFunction: DynamicForecastingFunction = JSON.parse(JSON.stringify(TestFunctionData));

    this.functionPredictor.forecast(forecastingFunction, (percentage) => {

    });
  }

}
