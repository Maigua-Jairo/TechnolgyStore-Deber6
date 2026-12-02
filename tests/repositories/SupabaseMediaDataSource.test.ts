import * as FileSystem from 'expo-file-system/legacy';
import { SupabaseMediaDataSource } from '../../src/data/supabase/SupabaseMediaDataSource';
import { supabase } from '../../src/data/supabase/SupabaseClient';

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

const mockFrom = jest.mocked(supabase.storage.from);

describe('SupabaseMediaDataSource', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(FileSystem.readAsStringAsync).mockResolvedValue('AQID');
    mockUpload.mockResolvedValue({ error: null });
    mockGetPublicUrl.mockReturnValue({ data: { publicUrl: 'https://storage.example/photo.png' } });
  });

  it('lee el URI de la imagen y sube los bytes con su MIME type', async () => {
    const datasource = new SupabaseMediaDataSource('productos');
    const imagen = {
      uri: 'file:///cache/photo.png',
      mimeType: 'image/png',
      fileName: 'photo.png',
    };

    await expect(datasource.subirImagen('productos/123.jpg', imagen)).resolves.toBe(
      'https://storage.example/photo.png',
    );

    expect(FileSystem.readAsStringAsync).toHaveBeenCalledWith(imagen.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    expect(mockFrom).toHaveBeenNthCalledWith(1, 'productos');
    expect(mockUpload).toHaveBeenCalledWith(
      'productos/123.jpg',
      expect.any(ArrayBuffer),
      { contentType: 'image/png', upsert: false },
    );
    expect(mockFrom).toHaveBeenNthCalledWith(2, 'productos');
  });
});
