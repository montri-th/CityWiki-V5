#!/usr/bin/env node

import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateMediaAssetContracts } from './media-spatial-crop-policy.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length) ||
    'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const reviewedAt = '2026-08-10'
const localeFilterArg = process.argv.find((arg) => arg.startsWith('--locale='))
const localeFilter = localeFilterArg
  ? new Set(
      localeFilterArg
        .slice('--locale='.length)
        .split(',')
        .map((localeId) => localeId.trim())
        .filter(Boolean),
    )
  : null

const selected = ({
  mediaAssetId,
  sourcePageUrl,
  directImageUrl,
  creator,
  licenseName,
  licenseUrl,
  requiredAttributionText,
  rightsEvidence,
  width,
  height,
  byteLength,
  sha256,
  captureDate,
  locationEvidence,
  boundaryRelation,
  privacyRisk,
  cropEditRecord,
  currentnessRisk,
  storyFit,
  caption,
  altText,
}) => ({
  mediaAssetId,
  sourcePageUrl,
  directImageUrl,
  creator,
  licenseName,
  licenseUrl,
  requiredAttributionText,
  usageRightsStatus: 'confirmed_reusable',
  rightsEvidence,
  pixelDimensions: { width, height },
  mimeType: 'image/jpeg',
  originalByteLength: byteLength,
  originalSha256: sha256,
  captureDate,
  locationEvidence,
  boundaryRelation,
  locationMatch:
    boundaryRelation === 'inside_reference_boundary_exact_coordinates'
      ? 'inside_reference_boundary_exact_coordinates_checked'
      : 'inside_reference_boundary_exact_named_anchor_checked',
  privacyRisk,
  cropEditRecord,
  currentnessRisk,
  storyFit,
  contentSafety: 'pass_for_internal_prototype_with_stated_crop_and_context_limits',
  caption,
  altText,
  liveReopenedAt: reviewedAt,
  sourcePageOpenStatus: 'opened_exact_canonical_page',
  directImageHealth: 'opened_exact_original',
  displayPermission: 'approved_internal_prototype_display',
  status: 'selected_hero_internal',
})

const withheld = ({
  mediaAssetId,
  sourcePageUrl,
  directImageUrl,
  creator,
  licenseName,
  licenseUrl,
  requiredAttributionText,
  rightsEvidence,
  width,
  height,
  byteLength,
  sha256,
  captureDate,
  locationEvidence,
  boundaryRelation,
  privacyRisk,
  cropEditRecord,
  currentnessRisk,
  storyFit,
  cameraCoordinates,
  spatialVerification,
  responsiveCropReview,
  caption,
  altText,
  displayPermission,
}) => ({
  mediaAssetId,
  sourcePageUrl,
  directImageUrl,
  creator,
  licenseName,
  licenseUrl,
  requiredAttributionText,
  usageRightsStatus: 'confirmed_reusable',
  rightsEvidence,
  pixelDimensions: { width, height },
  mimeType: 'image/jpeg',
  originalByteLength: byteLength,
  originalSha256: sha256,
  captureDate,
  locationEvidence,
  boundaryRelation,
  privacyRisk,
  cropEditRecord,
  currentnessRisk,
  storyFit,
  ...(cameraCoordinates ? { cameraCoordinates } : {}),
  ...(spatialVerification ? { spatialVerification } : {}),
  ...(responsiveCropReview ? { responsiveCropReview } : {}),
  ...(caption ? { caption } : {}),
  ...(altText ? { altText } : {}),
  contentSafety: 'withheld_after_exact_original_review',
  liveReopenedAt: reviewedAt,
  sourcePageOpenStatus: 'opened_exact_canonical_page',
  directImageHealth: 'opened_exact_original',
  displayPermission,
  status: 'withheld_after_revalidation',
})

const rows = [
  {
    localeId: 'ace339cf-74c1-430e-919e-480934a78c6f',
    asset: withheld({
      mediaAssetId: 'root-wang-prior-hero-revalidation',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3AWang_Lang_Pier_Bangkok.jpg',
      directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/49/Wang_Lang_Pier_Bangkok.jpg',
      creator: 'David McKelvey',
      licenseName: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
      requiredAttributionText: 'David McKelvey, CC BY 2.0',
      rightsEvidence: 'The exact Commons page and original were reopened on 2026-08-10; Commons identifies David McKelvey and CC BY 2.0.',
      width: 2592,
      height: 1458,
      byteLength: 2338674,
      sha256: '9106035b5c42b0f665604e439155a9a96fbcfd2ef5702b09c3edad5243c8dd20',
      captureDate: '2012-03-08',
      locationEvidence: 'Commons camera point 13.756205, 100.486761; a ring-aware check against the packaged boundary returned inside.',
      boundaryRelation: 'inside_reference_boundary_exact_coordinates',
      privacyRisk: 'fail_many_recognisable_passengers_are_a_primary_part_of_the_scene',
      cropEditRecord: 'No credible hero crop removes the recognisable passengers while retaining the ferry-interface story.',
      currentnessRisk: 'high_2012_pier_and_vessel_condition_cannot_represent_current_operations_or_access',
      storyFit: 'partial_ferry_interface_fit_but_privacy_and_currentness_fail_the_hero_role',
      displayPermission: 'withheld_privacy_and_currentness',
    }),
    failedGates: ['privacy', 'currentness', 'crop'],
    note: 'Rights, original file and coordinate containment passed, but the 2012 scene centres many recognisable passengers and cannot safely represent current pier operations.',
  },
  {
    localeId: '9d4e1da3-399c-4be3-a49e-60291297a750',
    asset: withheld({
      mediaAssetId: 'root-banthat-prior-hero-revalidation',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3ABanthat_Thong_Road.jpg',
      directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Banthat_Thong_Road.jpg',
      creator: 'Phoebus 28',
      licenseName: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      requiredAttributionText: 'Phoebus 28, CC BY-SA 4.0',
      rightsEvidence: 'The exact Commons page and original were reopened on 2026-08-10; Commons identifies own work, Phoebus 28 and CC BY-SA 4.0.',
      width: 2048,
      height: 1536,
      byteLength: 567201,
      sha256: '559dc88a8f66e56aed5d5963ab5bd3f3f4f62fb7d04f98df1a9199b9c093806a',
      captureDate: '2020-06-16',
      locationEvidence: 'The exact page names Banthat Thong Road but exposes no camera coordinate; the street-level frame does not identify a precise segment that can be checked against the polygon.',
      boundaryRelation: 'unresolved_exact_segment_without_camera_coordinate',
      privacyRisk: 'pass_no_recognisable_people',
      cropEditRecord: 'No crop can add a verifiable segment location or make the empty overnight condition representative.',
      currentnessRisk: 'high_empty_2020_overnight_scene_would_false-frame_current_daypart_and_activity',
      storyFit: 'fail_empty_road_erases_the_evidence_bound_food_work_and_timing_story',
      displayPermission: 'withheld_location_currentness_and_story_fit',
    }),
    failedGates: ['exact_location', 'boundary_containment', 'currentness', 'story_fit'],
    note: 'The exact road segment is unresolved and the empty overnight frame would impose an unsupported daypart and erase the food-work story.',
  },
  {
    localeId: '228edb69-6e1a-42f7-8001-f3eed7ee016d',
    asset: withheld({
      mediaAssetId: 'root-ratchaprasong-prior-hero-revalidation',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3ARatchaprasong.jpg',
      directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f3/Ratchaprasong.jpg',
      creator: 'Syced',
      licenseName: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      requiredAttributionText: 'Syced, CC0 1.0; responsive display crop only',
      rightsEvidence: 'The exact Commons page and 4080 x 3072 original were reopened on 2026-08-10; Commons identifies Syced, own work and CC0.',
      width: 4080,
      height: 3072,
      byteLength: 6384411,
      sha256: '4240253cc1ef2f1d6e69d8c1834fb512f1debc42703bc3a01564c0fc232011fc',
      captureDate: '2022-10-21',
      locationEvidence: 'Commons names the photographed subject as Ratchaprasong intersection; the rebuilt spatial ledger checks the exact named intersection/elevated-walkway anchor at 13.7445215, 100.5402624 inside the packaged boundary.',
      boundaryRelation: 'inside_reference_boundary_exact_named_anchor',
      privacyRisk: 'pass_people_are_small_non_primary_public_circulation_figures_with_no_children_primary',
      cropEditRecord: 'No pixel edit. Responsive crop must retain the street/elevated-circulation relationship and avoid enlarging any individual.',
      currentnessRisk: 'fail_2022_night_scene_cannot_represent_current_traffic_access_signs_or_crowding',
      storyFit: 'partial_level_change_fit_but_the_night_intersection_frame_overstates_a_current_visit_scene',
      displayPermission: 'withheld_currentness_and_story_fit',
    }),
    failedGates: ['currentness', 'story_fit'],
    note: 'Rights, file, date, named-anchor containment and privacy passed, but the 2022 night scene cannot serve as the current visitor-facing hero for this story.',
  },
  {
    localeId: 'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663',
    asset: withheld({
      mediaAssetId: 'root-wat-mangkon-prior-hero-revalidation',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Facade_of_Wat_Mangkon_Kamalawat.jpg',
      directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/60/Facade_of_Wat_Mangkon_Kamalawat.jpg',
      creator: 'Deepak-nsk',
      licenseName: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      requiredAttributionText: 'Deepak-nsk, CC0 1.0',
      rightsEvidence: 'The exact Commons page and 4096 x 3072 original were reopened on 2026-08-10; Commons identifies Deepak-nsk, own work and CC0.',
      width: 4096,
      height: 3072,
      byteLength: 6741598,
      sha256: 'e177dc1454d09030e3773a7593a551b7855ab7dd7577ff2554291f00297877bb',
      captureDate: '2025-05-26',
      cameraCoordinates: { lat: 13.743430, lon: 100.509542, source: 'Wikimedia Commons exact-file metadata' },
      spatialVerification: {
        method: 'ring_aware_point_in_polygon_with_holes_v1',
        boundarySha256: '08ddf1b8e707f093ec1bdf75b35cbc63ba8ca3ae9daed9ff5241924178dd6d74',
        contained: true,
        distanceToBoundaryM: 74.22,
      },
      locationEvidence: 'Commons camera point 13.743430, 100.509542; a ring-aware point-in-MultiPolygon check against the packaged boundary returned inside.',
      boundaryRelation: 'inside_reference_boundary_exact_coordinates',
      privacyRisk: 'pass_no_recognisable_people; religious portraits at frame edges require respectful crop treatment',
      cropEditRecord: 'FAIL: the actual 4096×3072 original has revered portrait banners at both side edges. The current 50% 50% CSS cover keeps the full source width at 1440×470, 1024×470 and the independently reviewed 760×540 slot, so both banners remain visible; only the 390×540 mobile slot excludes them.',
      responsiveCropReview: {
        objectFit: 'cover',
        objectPosition: { xPercent: 50, yPercent: 50 },
        sourcePixelDimensions: { width: 4096, height: 3072 },
        representativeSlots: [
          { slotId: 'desktop_1440x470', width: 1440, height: 470 },
          { slotId: 'tablet_1024x470', width: 1024, height: 470 },
          { slotId: 'independent_760x540', width: 760, height: 540 },
          { slotId: 'mobile_390x540', width: 390, height: 540 },
        ],
        sensitiveRegions: [
          { regionId: 'left_revered_portrait_banner', x: 0, y: 850, width: 650, height: 1300 },
          { regionId: 'right_revered_portrait_banner', x: 3400, y: 850, width: 696, height: 1300 },
        ],
        requiredOutcome: 'exclude_all_sensitive_regions_at_every_representative_slot',
        observedOutcome: 'fail_1440x470_1024x470_and_760x540_retain_both_portrait_banners',
      },
      currentnessRisk: 'low_recent_static_exterior_not_used_to_prove_current_hours_ceremony_access_or_crowding',
      storyFit: 'pass_threshold_and_ritual_objects_support_the_story_of_arrival_worship_and_different_spatial_rights',
      caption: 'ธรณีและอาคารด้านหน้าวัดมังกรกมลาวาสในภาพวันที่ 26 พฤษภาคม 2025; ภาพนี้ไม่ได้บอกเวลาเปิด พิธี การอนุญาตถ่ายภาพ หรือความหนาแน่นปัจจุบัน',
      altText: 'ด้านหน้าวัดมังกรกมลาวาส มีหลังคาประดับสีสัน กระถางธูปกลางลาน และไม่มีบุคคลในภาพ',
      displayPermission: 'withheld_crop_and_dignity',
    }),
    failedGates: ['crop', 'dignity'],
    note: 'The exact page, original, camera coordinate and boundary passed. Actual 50% 50% CSS-cover geometry at 1440×470, 1024×470 and the independently reviewed 760×540 slot retains the full original width and exposes both revered portrait banners, so the hero is withheld; the ledger cannot substitute for rendered behavior.',
  },
  {
    localeId: '7430567c-5878-422e-97ba-2dbad5f0d9fe',
    asset: withheld({
      mediaAssetId: 'root-sri-iam-prior-hero-revalidation',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:MRT_Si_Iam_Station.jpg',
      directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/c8/MRT_Si_Iam_Station.jpg',
      creator: 'Magnamonkun',
      licenseName: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      requiredAttributionText: 'Magnamonkun, CC BY-SA 4.0',
      rightsEvidence: 'The exact Commons page and original were reopened on 2026-08-10; Commons identifies own work, Magnamonkun and CC BY-SA 4.0.',
      width: 4032,
      height: 3024,
      byteLength: 2838144,
      sha256: 'b58676dfdf1bd6ae3a76521dcb997c7b1d286d84f0b9bead0514c14f8acb8ec9',
      captureDate: '2023-06-03',
      locationEvidence: 'The exact page names Si Iam station but supplies no camera coordinate; the scene subject is a named station inside the evidence search area, not a proven camera point.',
      boundaryRelation: 'inside_reference_boundary_exact_named_anchor',
      privacyRisk: 'pass_no_recognisable_people',
      cropEditRecord: 'No crop removes the roadworks and temporary barriers without falsely changing the photographed condition.',
      currentnessRisk: 'fail_2023_roadworks_and_temporary_barriers_could_be_misread_as_current_condition',
      storyFit: 'partial_station_identity_fit_but_fails_current_transfer_uncertainty_without_visible_caption_support',
      displayPermission: 'withheld_currentness_and_story_fit',
    }),
    failedGates: ['currentness', 'story_fit'],
    note: 'The image is reusable and names the station, but its roadworks and temporary barriers could be mistaken for current conditions in a hero slot that exposes no full evidence caption.',
  },
  {
    localeId: 'bba521fb-ecc2-4b8c-a4cd-eeb3e159ae4d',
    asset: withheld({
      mediaAssetId: 'root-ratchayothin-prior-hero-revalidation',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Ratchayothin_BTS_Station_Sign.jpg',
      directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/ff/Ratchayothin_BTS_Station_Sign.jpg',
      creator: 'Sirakorn',
      licenseName: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      requiredAttributionText: 'Sirakorn, CC BY 4.0',
      rightsEvidence: 'The exact Commons page and original were reopened on 2026-08-10; Commons identifies Sirakorn, own work and CC BY 4.0.',
      width: 4032,
      height: 3024,
      byteLength: 1962127,
      sha256: 'ea6485284d6c43a05d945f898864014cab675bd6ada621401f108f9e8bc8e485',
      captureDate: '2019-12-04',
      locationEvidence: 'Commons camera point 13.829922, 100.569556; ring-aware point-in-MultiPolygon checking against the packaged boundary returned outside.',
      boundaryRelation: 'outside_reference_boundary_exact_coordinates',
      privacyRisk: 'pass_no_recognisable_people',
      cropEditRecord: 'No crop changes the outside-boundary camera location.',
      currentnessRisk: 'medium_2019_sign_does_not_prove_current_service_access_or_wayfinding',
      storyFit: 'partial_arrival_identity_fit_but_exact_camera_containment_fails',
      displayPermission: 'withheld_boundary_containment',
    }),
    failedGates: ['boundary_containment'],
    note: 'Rights, original and privacy passed, but the exact Commons camera coordinate is outside the packaged reference polygon, so it cannot be carried forward as this locale hero.',
  },
  {
    localeId: 'b0f6b251-46cc-4704-9b60-d8b318fbd094',
    asset: withheld({
      mediaAssetId: 'root-kasetsart-prior-hero-revalidation',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Main_Auditorium_of_Kasetsart_University.jpg',
      directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e3/Main_Auditorium_of_Kasetsart_University.jpg',
      creator: 'Apichart Khunnawatbandit',
      licenseName: 'Public domain',
      licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
      requiredAttributionText: 'Apichart Khunnawatbandit, public domain',
      rightsEvidence: 'The exact Commons page and original were reopened on 2026-08-10; the page marks the own-work file as public domain.',
      width: 800,
      height: 236,
      byteLength: 40905,
      sha256: '94d74c08dc954c9c3e87c661e4c353480b1da4a597eb03162175bb9f5c37b9d5',
      captureDate: 'unknown_not_exposed_on_commons_page_or_original_metadata',
      locationEvidence: 'The exact page names the university main auditorium but exposes no camera coordinate.',
      boundaryRelation: 'inside_reference_boundary_exact_named_anchor',
      privacyRisk: 'pass_no_recognisable_people',
      cropEditRecord: 'The 800 x 236 panoramic original has insufficient pixels for a responsive hero crop.',
      currentnessRisk: 'fail_unknown_capture_date_and_no_current_condition_limit_can_be_made_visible_in_hero_projection',
      storyFit: 'fail_generic_auditorium_view_does_not_support_the_selected_question_and_learning_spine',
      displayPermission: 'withheld_dimensions_date_and_story_fit',
    }),
    failedGates: ['pixel_dimensions', 'capture_date', 'story_fit'],
    note: 'The file is reusable, but the 800 x 236 original, unknown capture date and generic auditorium subject fail the responsive hero and selected-story gates.',
  },
  {
    localeId: '4799a097-2826-41c1-94c3-3cdd193ed0e6',
    asset: withheld({
      mediaAssetId: 'root-somanas-prior-hero-revalidation',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B9%82%E0%B8%AA%E0%B8%A1%E0%B8%99%E0%B8%B1%E0%B8%AA%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%A7%E0%B8%A3%E0%B8%A7%E0%B8%B4%E0%B8%AB%E0%B8%B2%E0%B8%A3.jpg',
      directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/45/%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B9%82%E0%B8%AA%E0%B8%A1%E0%B8%99%E0%B8%B1%E0%B8%AA%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%A7%E0%B8%A3%E0%B8%A7%E0%B8%B4%E0%B8%AB%E0%B8%B2%E0%B8%A3.jpg',
      creator: 'Mastertongapollo',
      licenseName: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      requiredAttributionText: 'Mastertongapollo, CC BY-SA 4.0; responsive display crop only',
      rightsEvidence: 'The exact Commons page and 5472 x 3648 original were reopened on 2026-08-10; Commons identifies Mastertongapollo, own work and CC BY-SA 4.0.',
      width: 5472,
      height: 3648,
      byteLength: 14018910,
      sha256: 'e7e75cd19da6391fd755e7176d5b5d0fd60f02cb582d239a7f867f61471a0f16',
      captureDate: '2024-11-13',
      locationEvidence: 'Commons names and depicts Wat Somanas; the rebuilt spatial ledger checks the exact named temple anchors, including the exterior/chedi relation, inside the packaged boundary.',
      boundaryRelation: 'inside_reference_boundary_exact_named_anchor',
      privacyRisk: 'withheld_pending_independent_privacy_and_worship_context_review_even_though_no_recognisable_people_appear_in_the_uncropped_frame',
      cropEditRecord: 'No pixel edit. The proposed responsive crop has not passed independent review for architectural meaning, privacy and worship context.',
      currentnessRisk: 'low_2024_static_architecture_not_used_to_prove_current_hours_access_ceremony_or_condition',
      storyFit: 'withheld_pending_independent_confirmation_that_the_exterior_and_chedi_frame_does_not_imply_interior_access_or_worship_permission',
      displayPermission: 'withheld_pending_crop_privacy_worship_context_and_story_fit_review',
    }),
    failedGates: ['crop', 'privacy', 'worship_context', 'story_fit'],
    note: 'Rights, original, dimensions, date and named-place containment passed, but the responsive crop, privacy/worship context and final story fit remain under independent review, so the prior hero stays withheld.',
  },
]

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const writeJson = (file, value) => writeFile(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8')

const activeRows = localeFilter ? rows.filter((row) => localeFilter.has(row.localeId)) : rows

for (const row of activeRows) {
  const localeFile = path.join(releaseRoot, 'locales', `${row.localeId}.json`)
  const ledgerFile = path.join(releaseRoot, 'research', row.localeId, 'media-ledger.json')
  const qaFile = path.join(releaseRoot, 'research', row.localeId, 'qa-research.json')
  const boundaryFile = path.join(releaseRoot, 'boundaries', `${row.localeId}.geojson`)
  const locale = await readJson(localeFile)
  const qa = await readJson(qaFile)
  const boundary = await readJson(boundaryFile)
  validateMediaAssetContracts({ assets: [row.asset], geometry: boundary.geometry, localeId: row.localeId })
  const isSelected = row.asset.status === 'selected_hero_internal'

  if (isSelected) {
    const reviewedAlt = locale.media?.hero?.alt
    const reviewedCaption = locale.media?.hero?.caption
    locale.media = {
      hero: {
        url: row.asset.directImageUrl,
        sourceUrl: row.asset.sourcePageUrl,
        credit: row.asset.requiredAttributionText,
        licenseUrl: row.asset.licenseUrl,
        usageRightsStatus: row.asset.usageRightsStatus,
        ...(reviewedAlt ? { alt: reviewedAlt } : {}),
        ...(reviewedCaption ? { caption: reviewedCaption } : {}),
      },
    }
    if (Array.isArray(locale.quality?.gaps)) {
      locale.quality.gaps = locale.quality.gaps.filter((gap) => gap.code !== 'media')
    }
  } else {
    delete locale.media
    const mediaGap = Array.isArray(locale.quality?.gaps)
      ? locale.quality.gaps.find((gap) => gap.code === 'media')
      : null
    if (mediaGap) {
      mediaGap.status = 'open'
      mediaGap.descriptionTh = 'ภาพเดิมถูกพักหลังตรวจไฟล์ต้นฉบับ สิทธิ์ ตำแหน่ง crop ความเป็นส่วนตัว ความสดใหม่ และความเข้ากับเรื่อง'
      mediaGap.riskTh = 'การฝืนใช้ภาพเดิมอาจทำให้ผู้อ่านเข้าใจสภาพปัจจุบัน ตำแหน่ง หรือผู้คนผิด'
      mediaGap.neededEvidenceTh = 'หาและตรวจภาพทดแทนที่ผ่านทุกด่านกับเรื่องฉบับนี้'
    }
  }

  const ledger = {
    schemaVersion: 'citywiki-media-ledger-v1',
    releaseId,
    generatedAt: reviewedAt,
    localeId: row.localeId,
    mediaAssets: [row.asset],
    selectionReview: {
      publicProjectionIncludesMedia: isSelected,
      heroStatus: isSelected ? 'selected_after_live_revalidation' : 'withheld_after_revalidation',
      priorHeroDisposition: isSelected ? 'selected_after_live_revalidation' : 'withheld_after_revalidation',
      failedGates: row.failedGates,
      note: row.note,
      requiredPasses: [
        'exact_file',
        'rights',
        'direct_original',
        'pixel_dimensions',
        'camera_coordinate_or_exact_named_anchor',
        'boundary_containment',
        'crop',
        'privacy',
        'dignity',
        'currentness',
        'story_fit',
      ],
    },
  }

  await writeJson(localeFile, locale)
  await writeJson(ledgerFile, ledger)
  qa.metrics = { ...(qa.metrics || {}), reusableMediaCandidates: ledger.mediaAssets.length }
  await writeJson(qaFile, qa)
}

process.stdout.write(
  `${JSON.stringify(
    {
      releaseRoot,
      localeFilter: localeFilter ? [...localeFilter] : null,
      reviewedLocaleCount: activeRows.length,
      selectedHeroCount: activeRows.filter((row) => row.asset.status === 'selected_hero_internal').length,
      withheldHeroCount: activeRows.filter((row) => row.asset.status !== 'selected_hero_internal').length,
    },
    null,
    2,
  )}\n`,
)
