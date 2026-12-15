import { parse } from "cookie";
import { ApiError } from "../errors.js";
import { catalogVersion } from "../services/catalog.js";
import { currentJourney, journeyTag, previewTag, removeJourney, saveJourney } from "../services/journeys.js";
import { parseTrip, planTrip, plannerVersion } from "../services/planner.js";

const cookieName = "rihla.journey";
const cookieOptions = {
  path: "/api/journeys/current",
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};

function readToken(request) {
  return parse(request.headers.cookie ?? "")[cookieName];
}

function checkRevision(request, journey) {
  const expected = request.get("If-Match");
  if (expected && (!journey || (expected !== "*" && expected !== journeyTag(journey)))) {
    throw new ApiError(412, "Journey changed. Reload the saved trip.");
  }
  if (request.get("If-None-Match") === "*" && journey) {
    throw new ApiError(412, "A saved journey already exists.");
  }
}

export async function optimizeJourney(request, response) {
  const plans = await planTrip(parseTrip(request.body));
  response.set("ETag", previewTag(plans));
  response.set("X-Catalog-Version", String(catalogVersion));
  response.set("X-Planner-Version", String(plannerVersion));
  response.json(plans);
}

export async function getCurrentJourney(request, response) {
  const journey = await currentJourney(readToken(request));
  if (journey) response.set("ETag", journeyTag(journey));
  response.json(journey);
}

export async function putCurrentJourney(request, response) {
  const trip = parseTrip(request.body, { saving: true });
  const previousToken = readToken(request);
  const existing = await currentJourney(previousToken);
  checkRevision(request, existing);
  const { journey, token } = await saveJourney(
    existing, trip, request.body.selectedOption, request.get("X-Preview-ETag"),
  );
  response.cookie(cookieName, token ?? previousToken, { ...cookieOptions, expires: journey.expiresAt });
  response.set("ETag", journeyTag(journey));
  response.status(existing ? 200 : 201).json(journey);
}

export async function deleteCurrentJourney(request, response) {
  const journey = await currentJourney(readToken(request));
  checkRevision(request, journey);
  await removeJourney(journey);
  response.clearCookie(cookieName, cookieOptions);
  response.status(204).end();
}
