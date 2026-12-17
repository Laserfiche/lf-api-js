// Copyright (c) Laserfiche.
// Licensed under the MIT License. See LICENSE in the project root for license information.
import { repositoryId } from '../TestHelper.js';
import { CreateEntryWithPagingData, DeleteEntries, PagingTestData } from '../BaseTest.js';
import { _RepositoryApiClient } from '../CreateSession.js';
import 'isomorphic-fetch';

describe('Get Entry Next Links Tests', () => {
  let entryId: number = 1;
  // Fields, links and tags are paged on an entry this suite creates, so the tests do not depend
  // on what the shared repository's root folder holds. The listing tests still use the root folder.
  let pagingData: PagingTestData;

  beforeAll(async () => {
    pagingData = await CreateEntryWithPagingData(_RepositoryApiClient, 'NextLinkPaging');
  });

  afterAll(async () => {
    if (pagingData) {
      await DeleteEntries(_RepositoryApiClient, pagingData.createdEntryIds);
    }
  });

  test('Get Entry Field simple paging', async () => {
    let maxPageSize = 1;
    let prefer = `maxpagesize=${maxPageSize}`;
    let response = await _RepositoryApiClient.entriesClient.getFieldValues({ repoId: repositoryId, entryId: pagingData.entryId, prefer });
    expect(response).not.toBeNull();
    let nextLink = response.toJSON()['@odata.nextLink'];
    expect(nextLink).toBeDefined();
    expect(response.toJSON().value.length).toBe(maxPageSize);
    let response2 = await _RepositoryApiClient.entriesClient.getFieldValuesNextLink({ nextLink, maxPageSize });
    expect(response2).not.toBeNull();
    expect(response2.toJSON().value.length).toBe(maxPageSize);
  });

  test('Get Entry Links simple paging', async () => {
    let maxPageSize = 1;
    let prefer = `maxpagesize=${maxPageSize}`;
    let response = await _RepositoryApiClient.entriesClient.getLinkValuesFromEntry({ repoId: repositoryId, entryId: pagingData.entryId, prefer });
    expect(response).not.toBeNull();
    let nextLink = response.toJSON()['@odata.nextLink'];
    expect(nextLink).toBeDefined();
    expect(response.toJSON().value.length).toBe(maxPageSize);
    let response2 = await _RepositoryApiClient.entriesClient.getLinkValuesFromEntryNextLink({ nextLink, maxPageSize });
    expect(response2).not.toBeNull();
    expect(response2.toJSON().value.length).toBe(maxPageSize);
  });

  test('Get Entry Listing simple paging', async () => {
    let maxPageSize = 1;
    let prefer = `maxpagesize=${maxPageSize}`;
    let response = await _RepositoryApiClient.entriesClient.getEntryListing({ repoId: repositoryId, entryId, prefer });
    expect(response).not.toBeNull();
    let nextLink = response.toJSON()['@odata.nextLink'];
    expect(nextLink).not.toBeNull();
    expect(response.toJSON().value.length).toBeLessThanOrEqual(maxPageSize);
    let response2 = await _RepositoryApiClient.entriesClient.getEntryListingNextLink({ nextLink, maxPageSize });
    expect(response2).not.toBeNull();
    expect(response2.toJSON().value.length).toBeLessThanOrEqual(maxPageSize);
  });

  test('Get Entry Tags simple paging', async () => {
    let maxPageSize = 1;
    let prefer = `maxpagesize=${maxPageSize}`;
    let response = await _RepositoryApiClient.entriesClient.getTagsAssignedToEntry({ repoId: repositoryId, entryId: pagingData.entryId, prefer });
    expect(response).not.toBeNull();
    let nextLink = response.toJSON()['@odata.nextLink'];
    expect(nextLink).toBeDefined();
    expect(response.toJSON().value.length).toBe(maxPageSize);
    let response2 = await _RepositoryApiClient.entriesClient.getTagsAssignedToEntryNextLink({ nextLink, maxPageSize });
    expect(response2).not.toBeNull();
    expect(response2.toJSON().value.length).toBe(maxPageSize);
  });
});
