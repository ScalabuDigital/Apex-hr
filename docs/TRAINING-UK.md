# Training pages for the UK (Wave 1)

Corporate training and professional exam preparation on www.apexhrllc.co.uk,
approved on 30 November 2026 (URL decision D-021). They mirror the Nigeria
pages on www.apexhrllc.com, rewritten for UK employers. The pages are built
and were switched on the same day (`TRAINING_READY_TO_INDEX = true`): the
routes are Confirmed, indexable, in the service sitemap and linked from three
learning and leadership service pages. The copy is still an AI first draft;
the checklist below is still outstanding.

## Decisions

| Decision | Rule |
| --- | --- |
| Programmes | Same nine as Nigeria: four corporate programmes and five exam preparation pages. |
| Certifications | Exam preparation only. Apex HR is not an approved centre, learning partner or awarding body. |
| CIPD, NEBOSH, IOSH | On hold. The professional hub answers "Do you offer CIPD?" with "Not at present". |
| Fees and payment | Enquiry only. No prices or online payment. |
| Delivery | In-house, at a venue or online. No UK office or city is named. |

## Where things live

- Page list and the publish switch: `src/config/training.ts` (`TRAINING_READY_TO_INDEX`)
- Copy: `src/content/training-data.ts` (AI first draft, needs Apex HR review)
- Templates: `src/components/templates/training-templates.tsx`
- Enquiry form: `src/components/content/training-enquiry-form.tsx` (opens a
  pre-filled email to `hello@apexhrllc.com`, like the contact form)
- Routes: `src/lib/training-route.tsx` and `src/app/training/`
- Link band on three learning and leadership service pages:
  `src/components/sections/training-band.tsx` (hidden until publish)
- Rules guarded by `tests/unit/training-pages.test.tsx`

## Still outstanding

- [ ] Apex HR confirms which programmes it runs in the UK, formats, course
      length and who answers enquiries
- [ ] Copy review of all 12 pages; legal review of the HR Management page
      (Employment Rights Act 1996, Equality Act 2010, UK GDPR, Acas Code)
- [x] Add the 12 routes to the Master Routes sheet of the master workbook (R1089–R1100)

To take the pages down, set `TRAINING_READY_TO_INDEX = false` in
`src/config/training.ts`, lower the sitemap count tests by 12 and redeploy.
