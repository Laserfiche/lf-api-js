// Copyright (c) Laserfiche.
// Licensed under the MIT License. See LICENSE in the project root for license information.
import {
  Entry,
  PostEntryChildrenRequest,
  EntryType,
  WFieldInfo,
  PostEntryChildrenEntryType,
  WTemplateInfo,
  WFieldType,
  FieldToUpdate,
  ValueToUpdate,
  WTagInfo,
  PutTagRequest,
  PutLinksRequest,
  DeleteEntryWithAuditReason,
} from '../index.js';
import {
  OAuthAccessKey,
  repositoryId,
  testServicePrincipalKey,
  testHeader,
  username,
  password,
  baseUrl,
  authorizationType,
} from './TestHelper.js';
import { IRepositoryApiClient, RepositoryApiClient } from '../index.js';
import { authorizationTypeEnum as authType } from './AuthorizationType.js';

export async function CreateEntry(
  client: IRepositoryApiClient,
  entryName: string | undefined,
  parentEntryId: number = 1,
  autoRename: boolean = true
): Promise<Entry> {
  var request = new PostEntryChildrenRequest();
  request.entryType = PostEntryChildrenEntryType.Folder;
  request.name = entryName;
  var newEntry = await client.entriesClient.createOrCopyEntry({
    repoId: repositoryId,
    entryId: parentEntryId,
    request,
    autoRename,
  });
  expect(newEntry).not.toBeNull();
  expect(newEntry.parentId).toBe(parentEntryId);
  expect(newEntry.entryType).toBe(EntryType.Folder);
  return newEntry;
}

// [AI-Generated] by Opus 5.5 v0.001 on 2026-12-17
// Template ID of the repository's virtual "<Automatically select template>" template. Repositories with
// automatic template selection turned on list it alongside real templates; assigning it requests
// auto-classification rather than naming a template, so tests that assign a template must skip it.
export const AUTOMATIC_TEMPLATE_SELECTION_TEMPLATE_ID: number = 2147483646;

export function isAssignableTemplate(template: WTemplateInfo): boolean {
  return template.id !== AUTOMATIC_TEMPLATE_SELECTION_TEMPLATE_ID;
}

export interface PagingTestData {
  entryId: number;
  createdEntryIds: number[];
}

// Creates a folder with two field values, two tags and two links, so that paging tests with a page
// size of 1 always get a next link without depending on what the shared repository's root holds.
export async function CreateEntryWithPagingData(client: IRepositoryApiClient, testName: string): Promise<PagingTestData> {
  const createdEntryIds: number[] = [];
  const source: Entry = await CreateEntry(client, `RepositoryApiClientIntegrationTest JS ${testName} Source`);
  const entryId: number = Number(source.id);
  createdEntryIds.push(entryId);

  const fieldDefinitions: WFieldInfo[] =
    (await client.fieldDefinitionsClient.getFieldDefinitions({ repoId: repositoryId })).value ?? [];
  const stringFields: WFieldInfo[] = fieldDefinitions
    .filter((f) => f.fieldType === WFieldType.String && !f.constraint && (f.length ?? 0) >= 1 && !!f.name)
    .slice(0, 2);
  expect(stringFields.length, 'Need two unconstrained string field definitions').toBe(2);
  const fieldsToUpdate: { [key: string]: FieldToUpdate } = {};
  for (const field of stringFields) {
    const value: ValueToUpdate = new ValueToUpdate();
    value.value = 'a';
    value.position = 1;
    const fieldToUpdate: FieldToUpdate = new FieldToUpdate();
    fieldToUpdate.values = [value];
    fieldsToUpdate[field.name as string] = fieldToUpdate;
  }
  await client.entriesClient.assignFieldValues({ repoId: repositoryId, entryId, fieldsToUpdate });

  const tagDefinitions: WTagInfo[] =
    (await client.tagDefinitionsClient.getTagDefinitions({ repoId: repositoryId })).value ?? [];
  const tagNames: string[] = tagDefinitions
    .filter((t) => !t.isSecure && !!t.name)
    .slice(0, 2)
    .map((t) => t.name as string);
  expect(tagNames.length, 'Need two non-secure tag definitions').toBe(2);
  const tagRequest: PutTagRequest = new PutTagRequest();
  tagRequest.tags = tagNames;
  await client.entriesClient.assignTags({ repoId: repositoryId, entryId, tagsToAdd: tagRequest });

  const linksToAdd: PutLinksRequest[] = [];
  for (let i = 1; i <= 2; i++) {
    const target: Entry = await CreateEntry(client, `RepositoryApiClientIntegrationTest JS ${testName} Target ${i}`);
    createdEntryIds.push(Number(target.id));
    const link: PutLinksRequest = new PutLinksRequest();
    link.targetId = target.id;
    link.linkTypeId = 1;
    linksToAdd.push(link);
  }
  await client.entriesClient.assignEntryLinks({ repoId: repositoryId, entryId, linksToAdd });

  return { entryId, createdEntryIds };
}

export async function DeleteEntries(client: IRepositoryApiClient, entryIds: number[]): Promise<void> {
  for (const entryId of entryIds) {
    await client.entriesClient.deleteEntryInfo({ repoId: repositoryId, entryId, request: new DeleteEntryWithAuditReason() });
  }
}

export async function allFalse(arr: WFieldInfo[]): Promise<boolean> {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i].isRequired) {
      return false;
    }
  }
  return true;
}
let _RepositoryApiClient: IRepositoryApiClient;
export function createClient(): IRepositoryApiClient {
  if (!_RepositoryApiClient) {
    if (authorizationType === authType.CloudAccessKey) {
      if (!testServicePrincipalKey || !OAuthAccessKey)
        throw new Error(`testServicePrincipalKey or OAuthAccessKey is undefined`);
      _RepositoryApiClient = RepositoryApiClient.createFromAccessKey(testServicePrincipalKey, OAuthAccessKey);
    } else if (authorizationType === authType.APIServerUsernamePassword) {
      if (!repositoryId || !username || !password || !baseUrl)
        throw new Error(`RepositoryId, Username, Password, or BaseURL is undefined`);
      _RepositoryApiClient = RepositoryApiClient.createFromUsernamePassword(repositoryId, username, password, baseUrl);
    } else {
      throw new Error('Authorization type is undefined')
    }
    let defaultRequestHeaders: Record<string, string> = { 'X-LF-AppID': 'RepositoryApiClientIntegrationTest JS' };
    if (testHeader) {
      defaultRequestHeaders[testHeader] = 'true';
    }
    _RepositoryApiClient.defaultRequestHeaders = defaultRequestHeaders ?? '';
  }
  return _RepositoryApiClient;
}
