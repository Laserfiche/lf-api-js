// Copyright (c) Laserfiche.
// Licensed under the MIT License. See LICENSE in the project root for license information.
import { repositoryId } from '../TestHelper.js';
import {
  ODataValueContextOfIListOfFieldValue,
  ODataValueContextOfIListOfEntry,
  ODataValueContextOfIListOfWEntryLinkInfo,
  ODataValueContextOfIListOfWTagInfo
} from '../../index.js';
import { CreateEntryWithPagingData, DeleteEntries, PagingTestData } from '../BaseTest.js';
import { _RepositoryApiClient } from '../CreateSession.js';
import 'isomorphic-fetch';

describe('Get Entry Tests', () => {
  let entryId: number = 1;
  // Fields, links and tags are paged on an entry this suite creates, so the tests do not depend
  // on what the shared repository's root folder holds. The listing tests still use the root folder.
  let pagingData: PagingTestData;

  beforeAll(async () => {
    pagingData = await CreateEntryWithPagingData(_RepositoryApiClient, 'ForEachPaging');
  });

  afterAll(async () => {
    if (pagingData) {
      await DeleteEntries(_RepositoryApiClient, pagingData.createdEntryIds);
    }
  });

  test('Get Entry Listing for each paging', async () => {
    let maxPageSize = 10;
    // The root folder keeps growing in the shared test repository, so walking all of it
    // eventually exceeds the test timeout. A few pages are enough to exercise nextLink paging.
    const maxPages = 3;
    let entries = 0;
    let pages = 0;
    const callback = async (response: ODataValueContextOfIListOfEntry) => {
      if (!response.value) {
        throw new Error('response.value is undefined');
      }
      entries += response.value.length;
      pages += 1;
      return pages < maxPages;
    };
    await _RepositoryApiClient.entriesClient.getEntryListingForEach({ callback, repoId: repositoryId, entryId, maxPageSize });
    expect(entries).toBeGreaterThan(0);
    expect(pages).toBeGreaterThan(0);
    expect(pages).toBeLessThanOrEqual(maxPages);
  });

  test('Get Entry Field for each paging', async () => {
    // A page size of 1 makes the client follow next links across both values.
    let maxPageSize = 1;
    let entries = 0;
    let pages = 0;
    const callback = async (response: ODataValueContextOfIListOfFieldValue) => {
      if (!response.value) {
        throw new Error('response.value is undefined');
      }
      entries += response.value.length;
      pages += 1;
      return true;
    };
    await _RepositoryApiClient.entriesClient.getFieldValuesForEach({ callback, repoId: repositoryId, entryId: pagingData.entryId, maxPageSize });
    expect(entries).toBe(2);
    expect(pages).toBeGreaterThanOrEqual(2);
  });

  test('Get Entry Links for each paging', async () => {
    // A page size of 1 makes the client follow next links across both values.
    let maxPageSize = 1;
    let entries = 0;
    let pages = 0;
    const callback = async (response: ODataValueContextOfIListOfWEntryLinkInfo) => {
      if (!response.value) {
        throw new Error('response.value is undefined');
      }
      entries += response.value.length;
      pages += 1;
      return true;
    };
    await _RepositoryApiClient.entriesClient.getLinkValuesFromEntryForEach({ callback, repoId: repositoryId, entryId: pagingData.entryId, maxPageSize });
    expect(entries).toBe(2);
    expect(pages).toBeGreaterThanOrEqual(2);
  });

  test('Get Entry Tags for each paging', async () => {
    // A page size of 1 makes the client follow next links across both values.
    let maxPageSize = 1;
    let entries = 0;
    let pages = 0;
    const callback = async (response: ODataValueContextOfIListOfWTagInfo) => {
      if (!response.value) {
        throw new Error('response.value is undefined');
      }
      entries += response.value.length;
      pages += 1;
      return true;
    };
    await _RepositoryApiClient.entriesClient.getTagsAssignedToEntryForEach({ callback, repoId: repositoryId, entryId: pagingData.entryId, maxPageSize });
    expect(entries).toBe(2);
    expect(pages).toBeGreaterThanOrEqual(2);
  });
});
