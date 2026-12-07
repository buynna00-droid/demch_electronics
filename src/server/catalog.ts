import { database } from "./database.ts";
import type { Product, Category } from "../domain/catalog.ts";
import { LocalCatalogSource } from "./repositories/catalog.ts";
export async function catalogProducts(): Promise<Product[]> {
  return new LocalCatalogSource(await database()).products();
}
export async function catalogCategories(): Promise<Category[]> {
  return new LocalCatalogSource(await database()).categories();
}
export async function catalogImages(productId: string) {
  return new LocalCatalogSource(await database()).images(productId);
}
