export type Paged<T> = {
  data: T[]
  pagesCount: number
  currentPage: number
  totalCount: number
}

export type Item = {
  id: string
  name: string
  mainDetails: string
  refNumber: string
  additionalInfo: Record<string, string>
  mainImage: string | null
  price: number | null
  salePrice: number | null
  salePercintage: number | null
  avgRating: number | null
  reviewsCount: number | null
  availableQuantity: number | null
  categoryName: string | null
  categoryId: string | null
  description?: string | null
}

export type Category = {
  id: string
  name: string
  arName: string
  enName: string
  description: string | null
  image: string | null
  numOfItems: number | null
}

export type Package = {
  id: string
  name: string
  description: string | null
  image: string | null
  price: number | null
  items: { id: string; name: string; price: number | null }[] | null
}

export type Hero = {
  title: string
  description: string
  image: string
  redirectButton: string
  miniTitle1: string
  miniDescription1: string
  miniTitle2: string
  miniDescription2: string
  miniTitle3: string
  miniDescription3: string
}

export type Stats = Record<`statName${1 | 2 | 3 | 4}` | `statCount${1 | 2 | 3 | 4}`, string>

export type About = {
  title: string
  description: string
  redirectButton: string
  image1: string
  image2: string
  image3: string
}

export type Testimonial = { id: string; name: string; position: string; comment: string; rating: number }
export type Partner = { id: string; name: string }
export type Question = { id: string; question: string; answer: string }
export type Settings = {
  deliPhoneNumber: string
  deliEmail: string
  deliAddress: string
  instalink: string
  facebooklink: string
  tiktoklink: string
}
