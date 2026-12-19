import 'dart:io';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:mime/mime.dart';
import '../../api/api_client.dart';

class MediaUploadPage extends StatefulWidget {
  const MediaUploadPage({super.key});
  @override State<MediaUploadPage> createState() => _MediaUploadPageState();
}
class _MediaUploadPageState extends State<MediaUploadPage> {
  final _picker = ImagePicker();
  final _api = ApiClient(const String.fromEnvironment('API_URL', defaultValue: 'http://10.0.2.2:3000/api/v1'));
  String _status = 'Choose a profile image';
  bool _busy = false;
  Future<void> _upload() async {
    final picked = await _picker.pickImage(source: ImageSource.gallery, imageQuality: 95);
    if (picked == null) return;
    final file = File(picked.path);
    final mime = lookupMimeType(picked.path) ?? 'application/octet-stream';
    if (!['image/jpeg', 'image/png', 'image/webp'].contains(mime) || await file.length() > 10 * 1024 * 1024) {
      setState(() => _status = 'Only JPG, PNG or WebP images up to 10 MB are allowed.'); return;
    }
    setState(() { _busy = true; _status = 'Requesting upload grant…'; });
    try {
      final grantResponse = await _api.dio.post('/media/upload-grants', data: {'filename': picked.name, 'contentType': mime, 'sizeBytes': await file.length(), 'purpose': 'profile'});
      final grant = grantResponse.data as Map<String, dynamic>;
      setState(() => _status = 'Uploading securely…');
      final form = FormData();
      (grant['uploadFields'] as Map<String, dynamic>).forEach((key, value) => form.fields.add(MapEntry(key, value.toString())));
      form.files.add(MapEntry('file', await MultipartFile.fromFile(picked.path, filename: picked.name, contentType: DioMediaType.parse(mime))));
      await Dio().post(grant['uploadUrl'] as String, data: form, options: Options(contentType: 'multipart/form-data')); 
      await _api.dio.post('/media/${grant['assetId']}/finalize');
      setState(() => _status = 'Image uploaded and submitted for approval.');
    } on DioException catch (e) { setState(() => _status = e.message ?? 'Upload failed'); }
    finally { if (mounted) setState(() => _busy = false); }
  }
  @override Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Temple Community')),
    body: Center(child: Padding(padding: const EdgeInsets.all(24), child: Column(mainAxisSize: MainAxisSize.min, children: [
      const Icon(Icons.temple_hindu, size: 64), const SizedBox(height: 20), const Text('Family & Community', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
      const SizedBox(height: 12), Text(_status, textAlign: TextAlign.center), const SizedBox(height: 20),
      FilledButton.icon(onPressed: _busy ? null : _upload, icon: const Icon(Icons.upload), label: Text(_busy ? 'Please wait…' : 'Upload profile image')),
    ]))),
  );
}
