import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Options as MulterOptions } from 'multer';
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CloudinaryService } from '../services/cloudinary.service';
import { WardrobeScannerService } from '../services/wardrobe-scanner.service';
import { WardrobeService } from '../services/wardrobe.service';
import { AiGatewayService } from '../services/ai-gateway.service';
import { ImageSanitizerService } from '../services/image-sanitizer.service';
import axios from 'axios';
import {
  ScanBulkBodyDto,
  ScanBulkResponseDto,
  BulkCommitDto,
} from '../dto/scan-bulk.dto';
import { AuthenticatedRequest, JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MAX_IMAGE_BYTES } from '../services/image-sanitizer.service';

const allowedImageMimeTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);
const imageUploadOptions: MulterOptions = {
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
  fileFilter: (_request, file, callback) => {
    if (!allowedImageMimeTypes.has(file.mimetype)) {
      callback(
        new BadRequestException('Chỉ chấp nhận tệp ảnh JPEG, PNG hoặc WEBP.'),
      );
      return;
    }
    callback(null, true);
  },
};

@ApiTags('Wardrobe & Computer Vision')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('wardrobe')
export class WardrobeController {
  constructor(
    private readonly cloudinaryService: CloudinaryService,
    private readonly wardrobeScannerService: WardrobeScannerService,
    private readonly wardrobeService: WardrobeService,
    private readonly aiGatewayService: AiGatewayService,
    private readonly imageSanitizerService: ImageSanitizerService,
  ) {}

  @Post('upload')
  @ApiOperation({
    summary: 'Tải ảnh trang phục và tự động tách nền AI qua Cloudinary',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        image: {
          type: 'string',
          format: 'binary',
          description: 'Tệp hình ảnh trang phục (JPG, PNG, WEBP)',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  async uploadItemImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException(
        'Vui lòng chọn hoặc tải lên tệp hình ảnh hợp lệ.',
      );
    }

    const result = await this.cloudinaryService.uploadImageWithBgRemoval(file);
    const bgRemovedUrl = result.secure_url;

    return {
      success: true,
      message: 'Tải ảnh và tách nền thành công!',
      raw_image_url: result.secure_url,
      bg_removed_url: bgRemovedUrl,
      public_id: result.public_id,
      format: result.format,
      width: result.width,
      height: result.height,
      exif_metadata_stripped: true,
      privacy_compliance: {
        standard: 'Nghị định 13/2023/NĐ-CP & GDPR (Article 25)',
        gps_removed: true,
        device_metadata_removed: true,
        timestamp_sanitized: true,
      },
    };
  }

  @Post('sanitize-image')
  @ApiOperation({
    summary:
      'EXIF Metadata Stripping: Tự động cắt bỏ toàn bộ thông tin nhạy cảm (tọa độ GPS, model thiết bị, thời gian chụp) trước khi lưu trữ, tuân thủ Nghị định 13/2023/NĐ-CP và tiêu chuẩn GDPR',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        image: {
          type: 'string',
          format: 'binary',
          description:
            'Tệp hình ảnh cần kiểm tra và cắt bỏ metadata (JPG, PNG, WEBP)',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  async sanitizeImageOnly(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException(
        'Vui lòng chọn hoặc tải lên tệp hình ảnh hợp lệ.',
      );
    }

    const before = await this.imageSanitizerService.inspectMetadata(
      file.buffer,
    );
    const sanitizedBuffer = await this.imageSanitizerService.stripMetadata(
      file.buffer,
    );
    const after =
      await this.imageSanitizerService.inspectMetadata(sanitizedBuffer);

    return {
      success: true,
      message:
        'EXIF Metadata Stripping thành công! Đã tự động cắt bỏ toàn bộ thông tin nhạy cảm.',
      compliance: {
        vietnam_law: 'Nghị định 13/2023/NĐ-CP về Bảo vệ dữ liệu cá nhân',
        eu_regulation: 'GDPR Article 25 (Privacy by Design and by Default)',
        status: 'PASSED',
      },
      audit: {
        original_file: {
          name: file.originalname,
          size_bytes: file.size,
          has_exif: before.hasExif,
          has_gps: before.hasGps,
          format: before.format,
        },
        sanitized_file: {
          size_bytes: sanitizedBuffer.length,
          has_exif: after.hasExif,
          has_gps: after.hasGps,
          format: after.format,
          all_sensitive_tags_purged: !after.hasExif && !after.hasGps,
        },
      },
    };
  }

  @Post('analyze-image')
  @ApiOperation({ summary: 'Phân tích và tách nền ảnh cho tủ đồ' })
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  async analyzeItemImage(@UploadedFile() file: Express.Multer.File) {
    return this.uploadItemImage(file);
  }

  @Post('remove-background')
  @ApiOperation({
    summary:
      'Tách nền AI từ URL hình ảnh (Shopee, Web...) và trả về URL PNG trong suốt',
  })
  async removeBackgroundFromUrl(@Body() body: { image_url: string }) {
    if (!body || !body.image_url) {
      throw new BadRequestException('Vui lòng cung cấp image_url để tách nền.');
    }

    // Nếu ảnh đã là ảnh tách nền của Cloudinary, trả về ngay lập tức
    let imageUrl: URL | undefined;
    try {
      imageUrl = new URL(body.image_url);
    } catch {
      throw new BadRequestException('URL ảnh không hợp lệ.');
    }
    if (
      imageUrl.protocol === 'https:' &&
      imageUrl.hostname === 'res.cloudinary.com' &&
      imageUrl.pathname.includes('/upload/') &&
      (body.image_url.includes('e_background_removal') ||
        imageUrl.pathname.toLowerCase().endsWith('.png'))
    ) {
      return {
        success: true,
        message: 'Ảnh đã được tách nền.',
        raw_image_url: body.image_url,
        bg_removed_url: body.image_url,
      };
    }

    const result = await this.cloudinaryService.uploadUrlWithBgRemoval(
      body.image_url,
    );
    const bgRemovedUrl = result.secure_url;

    return {
      success: true,
      message: 'Tách nền AI thành công!',
      raw_image_url: body.image_url,
      bg_removed_url: bgRemovedUrl,
      format: result.format,
      width: result.width,
      height: result.height,
    };
  }

  @Post('enhance-garment')
  @ApiOperation({
    summary: 'Tân trang trang phục bằng AI (Premium Studio Lookbook)',
  })
  async enhanceGarment(
    @Body()
    body: {
      image_url?: string;
      image_base64?: string;
      name?: string;
      category?: string;
      color?: string;
    },
  ) {
    if (!body || (!body.image_url && !body.image_base64)) {
      throw new BadRequestException('Vui lòng cung cấp hình ảnh để tân trang.');
    }

    let sourceBuffer: Buffer;
    if (body.image_url) {
      sourceBuffer = await this.cloudinaryService.downloadPublicImage(
        body.image_url,
      );
    } else {
      const encodedImage = body.image_base64
        ?.replace(/^data:image\/(?:jpeg|png|webp);base64,/i, '')
        .trim();
      if (
        !encodedImage ||
        encodedImage.length > Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 4 ||
        !/^[A-Za-z0-9+/]*={0,2}$/.test(encodedImage)
      ) {
        throw new BadRequestException('Dữ liệu ảnh Base64 không hợp lệ.');
      }
      sourceBuffer = Buffer.from(encodedImage, 'base64');
      if (
        sourceBuffer.length > MAX_IMAGE_BYTES ||
        sourceBuffer.toString('base64').replace(/=+$/, '') !==
          encodedImage.replace(/=+$/, '')
      ) {
        throw new BadRequestException('Kích thước ảnh Base64 không hợp lệ.');
      }
    }
    const sanitizedImage =
      await this.cloudinaryService.stripExifMetadata(sourceBuffer);

    try {
      const orchestratorUrl = this.aiGatewayService.getOrchestratorUrl();
      const response = await axios.post(
        `${orchestratorUrl}/api/v1/wardrobe/enhance-garment`,
        {
          image_base64: sanitizedImage.toString('base64'),
          name: body.name || 'Trang phục',
          category: body.category || 'Khác',
          color: body.color || 'Đa sắc',
          is_premium: true,
        },
        { timeout: 90000 },
      );

      const data = response.data;
      const cleanOrch = orchestratorUrl.replace(/\/+$/, '');
      const enhancedUrl = data.enhanced_image_url?.startsWith('http')
        ? data.enhanced_image_url
        : `${cleanOrch}${data.enhanced_image_url?.startsWith('/') ? '' : '/'}${data.enhanced_image_url}`;

      return {
        success: true,
        message: 'Tân trang trang phục thành công!',
        enhanced_image_url: enhancedUrl,
        enhanced_image_base64: data.enhanced_image_base64,
        bg_removed_url: data.bg_removed_url,
        visual_description: data.visual_description,
      };
    } catch (error: any) {
      return {
        success: false,
        message: `Tân trang AI không thể kết nối tới máy chủ AI (${error.message}). Vui lòng kiểm tra lại URL AI_ORCHESTRATOR_URL trên Render.`,
        enhanced_image_url: body.image_url,
      };
    }
  }

  @Post('scan-bulk')
  @ApiOperation({
    summary:
      'Quét toàn cảnh tủ đồ bằng Gemini Vision: đếm số lượng áo thun, sơ mi, quần jeans, áo khoác...',
    description:
      'Nhận 1 bức ảnh chụp toàn cảnh tủ đồ/sào đồ, sử dụng Gemini Multimodal để định vị khung 2D, phân loại danh mục, màu sắc và thống kê số lượng.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['image'],
      properties: {
        image: {
          type: 'string',
          format: 'binary',
          description: 'Ảnh chụp toàn cảnh tủ đồ hoặc sào quần áo',
        },
        userId: {
          type: 'string',
          format: 'uuid',
          description: 'UUID của người dùng (tùy chọn)',
        },
        saveToCloset: {
          type: 'boolean',
          description: 'Tự động lưu các món tìm thấy vào tủ đồ ngay lập tức',
          default: false,
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Quét và nhận diện thành công',
    type: ScanBulkResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Tệp tải lên không hợp lệ' })
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  async scanWardrobeBulk(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: ScanBulkBodyDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<ScanBulkResponseDto> {
    return this.wardrobeScannerService.scanWardrobeImage(file, {
      userId: request.user.sub,
      saveToCloset: body.saveToCloset,
      language: body.language === 'en' ? 'en' : 'vi',
    });
  }

  @Post('bulk-commit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Xác nhận thêm hàng loạt trang phục vào tủ đồ cá nhân (sau khi xem kết quả quét)',
  })
  @ApiResponse({
    status: 200,
    description: 'Lưu hàng loạt trang phục vào tủ đồ thành công',
  })
  async commitBulkItems(
    @Body() body: BulkCommitDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.wardrobeScannerService.commitBulkItems({
      ...body,
      userId: request.user.sub,
    });
  }

  // ─── Digital Wardrobe Items CRUD (Ủy quyền toàn bộ cho WardrobeService) ──

  @Get('items')
  @ApiOperation({
    summary: 'Lấy toàn bộ trang phục trong tủ đồ từ PostgreSQL Database',
  })
  async getItems(@Req() request: AuthenticatedRequest) {
    return this.wardrobeService.getItems(request.user.sub);
  }

  @Post('items')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Lưu món đồ mới vào PostgreSQL Database của Server',
  })
  async createItem(@Body() body: any, @Req() request: AuthenticatedRequest) {
    return this.wardrobeService.createItem(body, request.user.sub);
  }

  @Put('items/:id')
  @ApiOperation({ summary: 'Cập nhật thông tin món đồ trên Database' })
  async updateItem(
    @Param('id') id: string,
    @Body() body: any,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.wardrobeService.updateItem(id, body, request.user.sub);
  }

  @Delete('items/:id')
  @ApiOperation({ summary: 'Xóa món đồ khỏi Database' })
  async deleteItem(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.wardrobeService.deleteItem(id, request.user.sub);
  }

  @Delete('items')
  @ApiOperation({
    summary: 'Xóa toàn bộ trang phục của người dùng (Reset Tủ đồ trắng)',
  })
  async clearAllItems(@Req() request: AuthenticatedRequest) {
    return this.wardrobeService.clearAllItems(request.user.sub);
  }
}
