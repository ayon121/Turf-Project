import { Query, QueryFilter } from "mongoose";
import { excludeField } from "./constants";

const MAX_LIMIT = 100;

// "a.b(c" -> "a\.b\(c" so user input is searched as plain text, not as a regex pattern
const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Builds a mongoose query from URL query params:
// ?searchTerm=dhaka&location=Mirpur&sort=-price&page=2&limit=10
export class QueryBuilder<T> {
  public modelQuery: Query<T[], T>;
  public readonly query: Record<string, string>;
  // every condition is collected here too, so getMeta() counts the same documents
  private filterQuery: QueryFilter<T> = {};

  constructor(modelQuery: Query<T[], T>, query: Record<string, string>) {
    this.modelQuery = modelQuery;
    this.query = query;
  }

  // fixed conditions built by the service, e.g. { isDeleted: false, sportType: "FOOTBALL" }.
  // Use this instead of filter() on public lists, so only whitelisted fields are filtered.
  where(conditions: QueryFilter<T>): this {
    this.filterQuery = { ...this.filterQuery, ...conditions };
    this.modelQuery = this.modelQuery.find(conditions);
    return this;
  }

  // exact match on any other query param, e.g. ?role=USER
  filter(): this {
    const filter = { ...this.query };

    for (const field of excludeField) {
      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
      delete filter[field];
    }

    // merge, do not replace: search() may already have added conditions
    this.filterQuery = { ...this.filterQuery, ...filter } as QueryFilter<T>;
    this.modelQuery = this.modelQuery.find(filter as QueryFilter<T>);
    return this;
  }

  // case-insensitive "contains" search on the given fields
  search(searchableField: string[]): this {
    const searchTerm = this.query.searchTerm?.trim();

    if (searchTerm) {
      const searchConditions = {
        $or: searchableField.map((field) => ({
          [field]: { $regex: escapeRegex(searchTerm), $options: "i" },
        })),
      } as QueryFilter<T>;

      this.filterQuery = { ...this.filterQuery, ...searchConditions };
      this.modelQuery = this.modelQuery.find(searchConditions);
    }

    return this;
  }

  // ?sort=price (low to high) or ?sort=-price (high to low)
  sort(): this {
    const sort = this.query.sort || "-createdAt";
    this.modelQuery = this.modelQuery.sort(sort);
    return this;
  }

  fields(): this {
    const fields = this.query.fields?.split(",").join(" ") || "";
    this.modelQuery = this.modelQuery.select(fields);
    return this;
  }

  private getPageAndLimit() {
    const page = Math.max(Number(this.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(this.query.limit) || 10, 1), MAX_LIMIT);
    return { page, limit };
  }

  paginate(): this {
    const { page, limit } = this.getPageAndLimit();
    const skip = (page - 1) * limit;

    this.modelQuery = this.modelQuery.skip(skip).limit(limit);
    return this;
  }

  build() {
    return this.modelQuery;
  }

  async getMeta() {
    const { page, limit } = this.getPageAndLimit();

    const totalDocuments = await this.modelQuery.model.countDocuments(this.filterQuery);
    const totalPage = Math.ceil(totalDocuments / limit);

    return { page, limit, total: totalDocuments, totalPage };
  }
}
