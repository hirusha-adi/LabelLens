import bundledCatalogue from "../data/catalogue.json";
import bundledDetails from "../data/details.json";
import type { AdditiveDetail, Catalogue } from "./types";

export const catalogue = bundledCatalogue as Catalogue;
export const detailsByCode = bundledDetails as Partial<Record<string, AdditiveDetail>>;
