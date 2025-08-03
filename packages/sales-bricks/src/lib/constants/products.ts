export interface Product {
  id: string
  name: string
  description?: string
}

export const PRODUCTS: Product[] = [
  {
    id: 'greatco-first',
    name: "GreatCo's First Product",
    description: "Our flagship product for enterprise customers"
  },
  {
    id: 'greatco-second',
    name: "GreatCo's Second Product", 
    description: "Advanced solution for growing businesses"
  },
  {
    id: 'greatco-third',
    name: "GreatCo's Third Product",
    description: "Specialized tool for specific use cases"
  }
]

export const DEFAULT_PRODUCT_ID = 'greatco-first' 