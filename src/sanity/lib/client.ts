import { cache } from "react";
import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId, useCdn } from "../env";

export const client = createClient({
  apiVersion,
  dataset,
  projectId,
  useCdn,
});

export async function getPosts() {
  return client.fetch(`
    *[_type == "post"] | order(publishedAt desc) {
      _id,
      title,
      slug,
      publishedAt,
      mainImage {
        asset->{
          _id,
          url
        },
        hotspot,
        crop
      },
      "excerpt": array::join(string::split((pt::text(body)), "")[0..120], "") + "..."
    }
  `, {}, { next: { tags: ['post'] } });
}

export async function getLatestPost() {
  return client.fetch(`
    *[_type == "post"] | order(publishedAt desc)[0] {
      _id,
      title,
      slug,
      publishedAt,
      mainImage {
        asset->{
          _id,
          url
        },
        hotspot,
        crop
      },
      "excerpt": array::join(string::split((pt::text(body)), "")[0..120], "") + "..."
    }
  `, {}, { next: { tags: ['post'] } });
}

export async function getLatestPosts(limit = 3) {
  const n = Math.max(1, Math.floor(Number(limit) || 3));
  return client.fetch(`
    *[_type == "post"] | order(publishedAt desc)[0...${n}] {
      _id,
      title,
      slug,
      publishedAt,
      mainImage {
        asset->{
          _id,
          url
        },
        hotspot,
        crop
      },
      "excerpt": array::join(string::split((pt::text(body)), "")[0..120], "") + "..."
    }
  `, {}, { next: { tags: ['post'] } });
}



export async function getPostBySlug(slug: string) {
  return client.fetch(
    `
    *[_type == "post" && slug.current == $slug][0] {
      _id,
      title,
      slug,
      publishedAt,
      mainImage {
        asset->{
          _id,
          url
        },
        hotspot,
        crop
      },
      body,
      relatedRace->{
        title,
        slug
      }
    }
  `,
    { slug },
    { next: { tags: ['post'] } }
  );
}

// Henter sesong-dokumenter
export async function getSeasonDocuments() {
  return client.fetch(`
    *[_type == "season"] | order(year desc) {
      _id,
      year,
      documents[] {
        title,
        "fileUrl": file.asset->url
      }
    }
  `, {}, { next: { tags: ['season'] } });
}

// Henter alle løp og treningsdager sortert på sesong og dato
export async function getSeasons() {
  return client.fetch(`
    *[_type == "race"] | order(date desc) {
      _id,
      title,
      slug,
      season,
      date,
      endDate,
      dateTbd,
      dateLabel,
      eventType,
      shortInfo,
      sportityCode,
      raceCategory,
      isNM,
      "colocatedRace": coalesce(
        relatedRace->{ _id, title, slug, raceCategory, eventType },
        *[_type == "race" && relatedRace._ref == ^._id][0]{ _id, title, slug, raceCategory, eventType }
      ),
      mainImage {
        asset->{
          _id,
          url
        }
      },
      track->{
        name,
        slug,
        logo { asset->{ url } },
        trackMap { asset->{ url } },
        thumbnail { asset->{ url } },
        websiteUrl
      }
    }
  `, {}, { next: { tags: ['race', 'track'] } });
}

export async function getUpcomingRaces() {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const currentYear = now.getFullYear();
  return client.fetch(`
    {
      "racing": *[_type == "race" && (!defined(eventType) || eventType != "practice") && (!defined(raceCategory) || raceCategory == "racing") && ((defined(date) && (date >= $today || (defined(endDate) && endDate >= $today))) || ((!defined(date) || dateTbd == true) && season >= $currentYear))] | order(defined(date) desc, date asc)[0] {
        _id, title, slug, date, endDate, dateTbd, dateLabel, eventType, raceCategory, isNM,
        "trackName": track->name,
        links[] {
          title,
          url,
          "fileUrl": file.asset->url
        }
      },
      "endurance": *[_type == "race" && (!defined(eventType) || eventType != "practice") && raceCategory == "endurance" && ((defined(date) && (date >= $today || (defined(endDate) && endDate >= $today))) || ((!defined(date) || dateTbd == true) && season >= $currentYear))] | order(defined(date) desc, date asc)[0] {
        _id, title, slug, date, endDate, dateTbd, dateLabel, eventType, raceCategory, isNM,
        "trackName": track->name,
        links[] {
          title,
          url,
          "fileUrl": file.asset->url
        }
      },
      "rally": *[_type == "race" && (!defined(eventType) || eventType != "practice") && raceCategory == "rally" && ((defined(date) && (date >= $today || (defined(endDate) && endDate >= $today))) || ((!defined(date) || dateTbd == true) && season >= $currentYear))] | order(defined(date) desc, date asc)[0] {
        _id, title, slug, date, endDate, dateTbd, dateLabel, eventType, raceCategory, isNM,
        "trackName": track->name,
        links[] {
          title,
          url,
          "fileUrl": file.asset->url
        }
      }
    }
  `, { today, currentYear }, { next: { tags: ['race'] } });
}

// Henter gjeldende sesongår for løpskalenderen (finner nyeste sesong med løp, standard 2027)
export async function getCalendarYear(): Promise<number> {
  const latestSeason = await client.fetch(`*[_type == "season"] | order(year desc)[0].year`, {}, { next: { tags: ['season'] } });
  return latestSeason || 2027;
}

// Henter ALLE løp og treningsdager for angitt sesongår (eller nyeste sesong / 2027)
export async function getCurrentYearRaces(targetYear?: number) {
  return client.fetch(`
    *[_type == "race" && season == coalesce($targetYear, *[_type == "season"] | order(year desc)[0].year, 2027)] | order(defined(date) desc, date asc) {
      _id,
      title,
      slug,
      date,
      endDate,
      dateTbd,
      dateLabel,
      eventType,
      shortInfo,
      sportityCode,
      raceCategory,
      isNM,
      "trackName": track->name
    }
  `, { targetYear: targetYear ?? null }, { next: { tags: ['race', 'track'] } });
}

// Henter et spesifikt løp / treningsdag (inklusive galleri og referat) basert på slug
export async function getRaceBySlug(slug: string) {
  return client.fetch(
    `
    *[_type == "race" && slug.current == $slug][0] {
      _id,
      title,
      slug,
      season,
      date,
      endDate,
      dateTbd,
      dateLabel,
      eventType,
      shortInfo,
      sportityCode,
      raceCategory,
      isNM,
      "colocatedRace": coalesce(
        relatedRace->{ _id, title, slug, raceCategory, eventType },
        *[_type == "race" && relatedRace._ref == ^._id][0]{ _id, title, slug, raceCategory, eventType }
      ),
      mainImage {
        asset->{
          _id,
          url
        }
      },
      track->{
        name,
        slug,
        logo { asset->{ url } },
        trackMap { asset->{ url } },
        thumbnail { asset->{ url } },
        mapsLink,
        websiteUrl,
        latitude,
        longitude
      },
      report,
      eventSupportRaceId,
      speedhiveEventId,
      links[] {
        title,
        url,
        "fileUrl": file.asset->url
      },
      gallery[] {
        asset->{
          _id,
          url
        },
        crop,
        hotspot,
        alt
      },
      relatedPosts[]->{
        title,
        slug
      },
      "submittedImages": *[_type == "submittedImage" && race._ref == ^._id && approved == true] {
        image {
          asset->{
            _id,
            url
          },
          crop,
          hotspot
        },
        submitterName
      }
    }
  `,
    { slug },
    { next: { tags: ['race', 'track', 'submittedImage'] } }
  );
}

export async function getDrivers() {
  return client.fetch(`
    *[_type == "driver"] | order(startNumber asc) {
      _id,
      name,
      slug,
      startNumber,
      carMake,
      teamName,
      categories,
      profileImage
    }
  `, {}, { next: { tags: ['driver'] } });
}

export async function getDriverTeasers() {
  return client.fetch(`
    *[_type == "driver" && defined(slug.current)] | order(startNumber asc) {
      _id,
      name,
      slug,
      startNumber,
      carMake,
      categories,
      profileImage
    }
  `, {}, { next: { tags: ['driver'] } });
}

export async function getDriverBySlug(slug: string) {
  return client.fetch(`
    *[_type == "driver" && slug.current == $slug][0] {
      _id,
      name,
      slug,
      startNumber,
      carMake,
      carImage,
      teamName,
      categories,
      debutYear,
      profileImage,
      bio,
      "gallery": gallery[] {
        asset->{
          ...,
          metadata { lqip }
        },
        crop,
        hotspot,
        alt
      }
    }
  `,
    { slug },
    { next: { tags: ['driver'] } }
  );
}

export async function getPresentationDrivers() {
  return client.fetch(`
    *[_type == "driver"] | order(startNumber asc) {
      _id,
      name,
      slug,
      startNumber,
      carMake,
      carImage,
      categories,
      debutYear,
      profileImage,
      bio
    }
  `, {}, { next: { tags: ['driver'] } });
}

export async function getRentals() {
  return client.fetch(`
    *[_type == "rentalAd" && !(_id in path("drafts.**"))] | order(_createdAt desc) {
      _id,
      title,
      slug,
      raceCategory,
      carInfo,
      description,
      price,
      availability,
      contactName,
      contactEmail,
      contactPhone,
      images[] {
        asset->{
          _id,
          url
        }
      }
    }
  `, {}, { next: { tags: ['rentalAd'] } });
}

export async function getProducts() {
  return client.fetch(`
    *[_type == "product" && isActive != false && !(_id in path("drafts.**"))] | order(productCode asc) {
      _id,
      productCode,
      slug,
      title,
      price,
      discipline,
      categories,
      inStock,
      defaultQuantity,
      salesCount,
      description,
      "images": images[0..0] {
        asset->{
          _id,
          url
        },
        alt
      }
    }
  `, {}, { next: { tags: ['product'] } });
}

export async function getProductsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  return client.fetch(`
    *[_type == "product" && _id in $ids && isActive != false && !(_id in path("drafts.**"))] {
      _id,
      productCode,
      title,
      price,
      inStock
    }
  `, { ids }, { next: { tags: ['product'] } });
}

export const getProductBySlug = cache(async (slug: string) => {
  return client.fetch(`
    *[_type == "product" && slug.current == $slug && isActive != false][0] {
      _id,
      productCode,
      slug,
      title,
      price,
      discipline,
      categories,
      inStock,
      stockCount,
      defaultQuantity,
      salesCount,
      description,
      images[] {
        asset->{
          _id,
          url
        },
        hotspot,
        crop,
        alt
      }
    }
  `, { slug }, { next: { tags: ['product'] } });
});
