import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { BgRemovalService } from './bg-removal.service';
import { CloudinaryService } from './cloudinary.service';
import { ImageSanitizerService } from './image-sanitizer.service';

jest.mock('axios');

describe('CloudinaryService remote image validation', () => {
  let service: CloudinaryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CloudinaryService,
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: BgRemovalService, useValue: {} },
        { provide: ImageSanitizerService, useValue: {} },
      ],
    }).compile();

    service = module.get<CloudinaryService>(CloudinaryService);
    jest.clearAllMocks();
  });

  it.each([
    'http://example.com/image.png',
    'https://127.0.0.1/image.png',
    'https://169.254.169.254/latest/meta-data/',
    'https://[::1]/image.png',
  ])(
    'rejects unsafe remote image URL %s before making a request',
    async (url) => {
      await expect(service.downloadPublicImage(url)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(axios.get).not.toHaveBeenCalled();
    },
  );
});
