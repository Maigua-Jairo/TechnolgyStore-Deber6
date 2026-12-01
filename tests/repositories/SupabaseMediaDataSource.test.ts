import * as FileSystem from 'expo-file-system/legacy';
import { SupabaseMediaDataSource } from '../../src/data/supabase/SupabaseMediaDataSource';

const mockUpload = jest.fn();
const mockGetPublicUrl = jest.fn();

jest.mock('expo-file-system/legacy', () => ({
  EncodingType: { Base64: 'base64' },
  readAsStringAsync: jest.fn(),
}));

jest.mock('../../src/data/supabase/SupabaseClient', () => ({
  supabase: {
    storage: {
      from: jest.fn(() => ({
        upload: mockUpload,
        getPublicUrl: mockGetPublicUrl,
      })),
    },
  },
}));

describe('SupabaseMediaDataSource', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(FileSystem.readAsStringAsync).mockResolvedValue('AQID');
    mockUpload.mockResolvedValue({ error: null });
    mockGetPublicUrl.mockReturnValue({ data: { publicUrl: 'https://storage.example/photo.png' } });
  });

  it('lee el URI de la imagen y sube los bytes con su MIME type', async () => {
    const datasource = new SupabaseMediaDataSource();
    const imagen = {
      uri: 'file:///cache/photo.png',
      mimeType: 'image/png',
      fileName: 'photo.png',
    };

    await expect(datasource.subirImagen('room-1', imagen)).resolves.toBe(
      'https://storage.example/photo.png',
    );

    expect(FileSystem.readAsStringAsync).toHaveBeenCalledWith(imagen.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    expect(mockUpload).toHaveBeenCalledWith(
      expect.stringMatching(/^room-1\/\d+\.png$/),
      expect.any(ArrayBuffer),
      { contentType: 'image/png', upsert: false },
    );
  });
});
