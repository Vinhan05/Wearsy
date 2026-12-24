import {
  BadRequestException,
  HttpException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import * as streamifier from 'streamifier';
import axios from 'axios';
import * as https from 'node:https';
import { lookup as dnsLookup } from 'node:dns/promises';
import { BlockList, isIP } from 'node:net';
import { BgRemovalService } from './bg-removal.service';
import {
  ImageSanitizerService,
  MAX_IMAGE_BYTES,
} from './image-sanitizer.service';

const blockedNetworks = new BlockList();
[
  ['0.0.0.0', 8, 'ipv4'],
  ['10.0.0.0', 8, 'ipv4'],
  ['100.64.0.0', 10, 'ipv4'],
  ['127.0.0.0', 8, 'ipv4'],
  ['169.254.0.0', 16, 'ipv4'],
  ['172.16.0.0', 12, 'ipv4'],
  ['192.0.0.0', 24, 'ipv4'],
  ['192.0.2.0', 24, 'ipv4'],
  ['192.88.99.0', 24, 'ipv4'],
  ['192.168.0.0', 16, 'ipv4'],
  ['198.18.0.0', 15, 'ipv4'],
  ['198.51.100.0', 24, 'ipv4'],
  ['203.0.113.0', 24, 'ipv4'],
  ['224.0.0.0', 4, 'ipv4'],
  ['240.0.0.0', 4, 'ipv4'],
  ['::', 128, 'ipv6'],
  ['::1', 128, 'ipv6'],
  ['::ffff:0:0', 96, 'ipv6'],
  ['64:ff9b:1::', 48, 'ipv6'],
  ['100::', 64, 'ipv6'],
  ['2001::', 23, 'ipv6'],
  ['2001:db8::', 32, 'ipv6'],
  ['2002::', 16, 'ipv6'],
  ['fc00::', 7, 'ipv6'],
  ['fe80::', 10, 'ipv6'],
  ['ff00::', 8, 'ipv6'],
].forEach(([address, prefix, family]) =>
  blockedNetworks.addSubnet(
    address as string,
    prefix as number,
    family as 'ipv4' | 'ipv6',
  ),
);

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly bgRemovalService: BgRemovalService,
    private readonly imageSanitizerService: ImageSanitizerService,
  ) {}

  private getCredentials() {
    const credentials = {
      cloud_name:
        process.env.CLOUDINARY_CLOUD_NAME ||
        this.configService.get<string>('CLOUDINARY_CLOUD_NAME'),
      api_key:
        process.env.CLOUDINARY_API_KEY ||
        this.configService.get<string>('CLOUDINARY_API_KEY'),
      api_secret:
        process.env.CLOUDINARY_API_SECRET ||
        this.configService.get<string>('CLOUDINARY_API_SECRET'),
      secure: true,
    };

    if (
      !credentials.cloud_name ||
      !credentials.api_key ||
      !credentials.api_secret
    ) {
      throw new ServiceUnavailableException(
        'Cloudinary credentials are not configured.',
      );
    }

    cloudinary.config(credentials);
    return credentials;
  }

  private async uploadBufferToCloudinary(
    buffer: Buffer,
    folder = 'wearsy/wardrobe_items',
    format?: string,
  ): Promise<UploadApiResponse> {
    const creds = this.getCredentials();

    // 1. EXIF Metadata Stripping: Tự động loại bỏ toàn bộ tọa độ GPS, model thiết bị, ngày giờ chụp
    // Tuân thủ nghiêm ngặt Nghị định 13/2023/NĐ-CP và tiêu chuẩn GDPR
    const cleanBuffer = await this.imageSanitizerService.stripMetadata(buffer);

    return new Promise((resolve, reject) => {
      const options: any = {
        ...creds,
        folder,
        image_metadata: false, // Lớp bảo vệ bổ sung phía Cloudinary uploader
        exif: false,
      };
      if (format) options.format = format;

      const uploadStream = cloudinary.uploader.upload_stream(
        options,
        (error, result) => {
          if (error) {
            this.logger.error('Lỗi khi tải ảnh lên Cloudinary:', error);
            return reject(error);
          }
          resolve(result as UploadApiResponse);
        },
      );

      streamifier.createReadStream(cleanBuffer).pipe(uploadStream);
    });
  }

  /**
   * Upload ảnh lên Cloudinary kèm tính năng tách nền AI Miễn phí 100% vĩnh viễn (Node.js AI)
   * và lưu trữ dưới dạng PNG trong suốt.
   * Toàn bộ siêu dữ liệu EXIF/GPS đều được cắt bỏ sạch trước khi tách nền hoặc lưu trữ.
   */
  async uploadImageWithBgRemoval(
    file: Express.Multer.File,
  ): Promise<UploadApiResponse> {
    // Tiền xử lý làm sạch EXIF/GPS cho file gốc ngay từ cổng nhận
    const sanitizedOriginal = await this.imageSanitizerService.stripMetadata(
      file.buffer,
    );

    try {
      this.logger.log(
        'Đang chạy tách nền AI (Free 100%) cho file ảnh đã strip EXIF...',
      );
      const pngBuffer =
        await this.bgRemovalService.removeBackground(sanitizedOriginal);
      return await this.uploadBufferToCloudinary(
        pngBuffer,
        'wearsy/wardrobe_items',
        'png',
      );
    } catch (bgError) {
      this.logger.warn(
        `Tách nền AI thất bại (${bgError.message}). Fallback sử dụng ảnh gốc (đã làm sạch EXIF/GPS) tải lên Cloudinary.`,
      );
      return await this.uploadBufferToCloudinary(
        sanitizedOriginal,
        'wearsy/wardrobe_items',
      );
    }
  }

  /**
   * Upload ảnh thông thường (không tách nền, ví dụ quét ảnh tủ đồ)
   * Vẫn đảm bảo 100% cắt bỏ EXIF/GPS trước khi lưu trữ đám mây.
   */
  async uploadImage(
    file: Express.Multer.File,
    folder = 'wearsy/general',
  ): Promise<UploadApiResponse> {
    return await this.uploadBufferToCloudinary(file.buffer, folder);
  }

  /**
   * Upload ảnh từ một URL từ xa (Shopee, web...) lên Cloudinary kèm tính năng tách nền AI
   */
  async uploadUrlWithBgRemoval(imageUrl: string): Promise<UploadApiResponse> {
    const originalBuffer = await this.downloadPublicImage(imageUrl);
    try {
      this.logger.log('Đang chạy tách nền AI cho ảnh từ URL an toàn.');
      const pngBuffer =
        await this.bgRemovalService.removeBackground(originalBuffer);
      return await this.uploadBufferToCloudinary(
        pngBuffer,
        'wearsy/wardrobe_items',
        'png',
      );
    } catch (bgError) {
      this.logger.warn(
        `Tách nền AI từ URL thất bại (${bgError.message}). Tải ảnh gốc đã làm sạch lên Cloudinary.`,
      );
      return await this.uploadBufferToCloudinary(
        originalBuffer,
        'wearsy/wardrobe_items',
      );
    }
  }

  async downloadPublicImage(imageUrl: string): Promise<Buffer> {
    let target: URL;
    try {
      target = new URL(imageUrl);
    } catch {
      throw new BadRequestException('URL ảnh không hợp lệ.');
    }

    if (
      target.protocol !== 'https:' ||
      !target.hostname ||
      target.username ||
      target.password ||
      (target.port && target.port !== '443')
    ) {
      throw new BadRequestException(
        'URL ảnh phải sử dụng HTTPS công khai trên cổng chuẩn.',
      );
    }

    const hostname = target.hostname.replace(/^\[|\]$/g, '');
    const family = isIP(hostname);
    let addresses: Array<{ address: string; family: number }>;
    try {
      addresses = family
        ? [{ address: hostname, family }]
        : await dnsLookup(hostname, { all: true, verbatim: true });
    } catch {
      throw new BadRequestException('Không thể phân giải máy chủ của URL ảnh.');
    }

    if (
      addresses.length === 0 ||
      addresses.some((address) =>
        blockedNetworks.check(
          address.address,
          address.family === 4 ? 'ipv4' : 'ipv6',
        ),
      )
    ) {
      throw new BadRequestException(
        'URL ảnh không được trỏ tới địa chỉ mạng nội bộ hoặc địa chỉ đặc biệt.',
      );
    }

    const pinnedAddress = addresses[0];
    const httpsAgent = new https.Agent({
      lookup: (_hostname, options, callback) => {
        if (options.all) {
          callback(null, [pinnedAddress]);
        } else {
          callback(null, pinnedAddress.address, pinnedAddress.family);
        }
      },
    });

    try {
      const response = await axios.get<ArrayBuffer>(target.href, {
        httpsAgent,
        proxy: false,
        maxRedirects: 0,
        maxContentLength: MAX_IMAGE_BYTES,
        maxBodyLength: MAX_IMAGE_BYTES,
        responseType: 'arraybuffer',
        timeout: 10000,
      });
      const contentType = String(response.headers['content-type'] || '')
        .split(';')[0]
        .trim()
        .toLowerCase();
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(contentType)) {
        throw new BadRequestException(
          'URL không trả về ảnh JPEG, PNG hoặc WEBP.',
        );
      }

      const imageBuffer = Buffer.from(response.data);
      if (imageBuffer.length === 0 || imageBuffer.length > MAX_IMAGE_BYTES) {
        throw new BadRequestException('Kích thước ảnh từ URL không hợp lệ.');
      }
      return await this.imageSanitizerService.stripMetadata(imageBuffer);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new BadRequestException(
        'Không thể tải ảnh an toàn từ URL đã cung cấp.',
      );
    } finally {
      httpsAgent.destroy();
    }
  }

  /**
   * EXIF Metadata Stripping: Tự động cắt bỏ toàn bộ thông tin nhạy cảm
   * (tọa độ GPS, model thiết bị, thời gian chụp) trước khi lưu trữ,
   * tuân thủ Nghị định 13/2023/NĐ-CP và tiêu chuẩn GDPR.
   */
  async stripExifMetadata(
    fileOrBuffer: Express.Multer.File | Buffer,
  ): Promise<Buffer> {
    const buffer = Buffer.isBuffer(fileOrBuffer)
      ? fileOrBuffer
      : fileOrBuffer.buffer;
    return await this.imageSanitizerService.stripMetadata(buffer);
  }

  async deleteImageByUrl(imageUrl: string): Promise<void> {
    if (!imageUrl?.includes('/upload/')) return;

    try {
      const afterUpload = imageUrl.split('/upload/')[1];
      const publicPath = afterUpload
        .replace(/^v\d+\//, '')
        .replace(/\.[^.]+$/, '');
      await cloudinary.uploader.destroy(publicPath, { resource_type: 'image' });
    } catch (error) {
      this.logger.warn(
        `Không thể xóa tài nguyên Cloudinary: ${error?.message || error}`,
      );
    }
  }
}
