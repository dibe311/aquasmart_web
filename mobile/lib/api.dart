import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;

class VisionDetection {
  final String className;
  final double confidence;
  final List<int> box;

  const VisionDetection({
    required this.className,
    required this.confidence,
    required this.box,
  });

  factory VisionDetection.fromJson(Map<String, dynamic> json) {
    return VisionDetection(
      className: json['class'] as String? ?? 'unknown',
      confidence: (json['confidence'] as num?)?.toDouble() ?? 0.0,
      box: (json['box'] as List<dynamic>?)?.map((e) => (e as num).toInt()).toList() ?? [],
    );
  }

  Map<String, dynamic> toJson() => {
    'class': className,
    'confidence': confidence,
    'box': box,
  };
}

class VisionDetectionResult {
  final String domain;
  final int detectionsCount;
  final String primaryStatus;
  final String severity;
  final List<VisionDetection> detections;
  final List<String> recommendations;
  final int? loggedObservationId;
  final int? detectedFishCount;
  final int? healthyCount;
  final int? diseasedCount;
  final List<String> primaryIssues;

  const VisionDetectionResult({
    required this.domain,
    required this.detectionsCount,
    required this.primaryStatus,
    required this.severity,
    required this.detections,
    required this.recommendations,
    this.loggedObservationId,
    this.detectedFishCount,
    this.healthyCount,
    this.diseasedCount,
    this.primaryIssues = const [],
  });

  factory VisionDetectionResult.fromJson(Map<String, dynamic> json) {
    final domain = json['domain'] as String? ?? 'melon';
    final rawDetections = (json['detections'] as List<dynamic>?) ?? [];
    final detections = rawDetections
        .map((e) => VisionDetection.fromJson(e as Map<String, dynamic>))
        .toList();

    final recs = (json['recommendations'] as List<dynamic>?)
            ?.map((e) => e.toString())
            .toList() ??
        (json['water_quality_actions'] as List<dynamic>?)
            ?.map((e) => e.toString())
            .toList() ??
        [];

    final issues = (json['primary_issues'] as List<dynamic>?)
            ?.map((e) => e.toString())
            .toList() ??
        [];

    return VisionDetectionResult(
      domain: domain,
      detectionsCount: (json['detections_count'] as num?)?.toInt() ??
          (json['detected_fish_count'] as num?)?.toInt() ??
          detections.length,
      primaryStatus: (json['primary_status'] as String?) ??
          (issues.isNotEmpty ? issues.first : 'healthy'),
      severity: (json['severity'] as String?) ?? 'healthy',
      detections: detections,
      recommendations: recs,
      loggedObservationId: (json['logged_observation_id'] as num?)?.toInt(),
      detectedFishCount: (json['detected_fish_count'] as num?)?.toInt(),
      healthyCount: (json['healthy_count'] as num?)?.toInt(),
      diseasedCount: (json['diseased_count'] as num?)?.toInt(),
      primaryIssues: issues,
    );
  }
}

class AquaSmartApi {
  final String baseUrl;
  final String? deviceKey;

  const AquaSmartApi({
    this.baseUrl = 'http://localhost:5000',
    this.deviceKey,
  });

  /// Mengunggah citra pengamatan ke endpoint YOLOv11 Vision AquaSmart.
  /// Mendukung domain 'melon' dan 'fish'.
  Future<VisionDetectionResult> uploadVisionSnapshot(
    File imageFile,
    String domain,
    String deviceId,
  ) async {
    final endpoint = domain.toLowerCase() == 'fish' ? 'detect-fish' : 'detect-melon';
    final uri = Uri.parse('$baseUrl/api/v1/vision/$endpoint');

    final request = http.MultipartRequest('POST', uri)
      ..fields['device_id'] = deviceId
      ..files.add(await http.MultipartFile.fromPath('image', imageFile.path));

    if (deviceKey != null && deviceKey!.isNotEmpty) {
      request.headers['X-Device-Key'] = deviceKey!;
      request.headers['X-Device-Id'] = deviceId;
    }

    final streamedResponse = await request.send();
    final response = await http.Response.fromStream(streamedResponse);

    if (response.statusCode != 200) {
      String errorMessage = 'Vision analysis failed (${response.statusCode})';
      try {
        final errorJson = jsonDecode(response.body) as Map<String, dynamic>;
        if (errorJson.containsKey('error')) {
          errorMessage = errorJson['error']['message'] ?? errorMessage;
        }
      } catch (_) {}
      throw HttpException(errorMessage, uri: uri);
    }

    final data = jsonDecode(response.body) as Map<String, dynamic>;
    return VisionDetectionResult.fromJson(data);
  }
}
