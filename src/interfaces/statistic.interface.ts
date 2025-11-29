export interface StatisticResponse {
  propertyName: string
  income: number
}

export interface StatisticRequest {
  month: number
  year: number
}

export interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    backgroundColor: string
    borderColor: string
    borderWidth: number
  }[]
}

export interface MonthOption {
  value: number
  label: string
}

export interface YearOption {
  value: number
  label: string
}