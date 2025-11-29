export interface ProvinceData {
  code: string
  name: string
}

export interface ProvinceResponse {
  data: ProvinceData[]
  meta: {
    administrative_area_level: number
    updated_at: string
  }
}