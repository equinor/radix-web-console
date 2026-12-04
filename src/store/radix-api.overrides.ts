/**
 * DO NOT USE THIS FILE FOR ANYTHING ELSE THAN TEMPORARY FIXES.
 *
 * Overrides for the radix-api endpoints.
 *
 * This file is helpful for when the generated API contract does not match what backend actually returns,
 * and we want to create a patch until backend is fixed.
 *
 * Backend and frontend should be aligned, and this file should only be used as a temporary workarounds.
 */

import { type Component, radixApi } from './radix-api'

radixApi.enhanceEndpoints({
  endpoints: {
    // PATCH: Ensure that the components endpoint always returns an array, even if the response is null.
    // Remove when this is fixed: https://github.com/equinor/radix-web-console/issues/1474
    components: {
      transformResponse: (components: Component[] | null) => components ?? [],
    },
  },
})
