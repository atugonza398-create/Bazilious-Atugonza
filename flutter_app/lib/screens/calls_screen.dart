import 'package:flutter/material.dart';

class CallsScreen extends StatelessWidget {
  const CallsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Calls')),
      body: ListView(
        children: [
          _buildCallItem(context, 'Sarah Miller', 'Incoming Video Call', Icons.videocam, Colors.green),
          _buildCallItem(context, 'John Doe', 'Missed Voice Call', Icons.call_missed, Colors.red),
          _buildCallItem(context, 'Emily Chen', 'Yesterday, 8:45 PM', Icons.call_made, Colors.grey),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _showStartCallDialog(context),
        backgroundColor: Colors.brown,
        child: const Icon(Icons.add_call, color: Colors.white),
      ),
    );
  }

  Widget _buildCallItem(BuildContext context, String name, String subtitle, IconData icon, Color iconColor) {
    return ListTile(
      leading: const CircleAvatar(backgroundColor: Colors.brown, child: Icon(Icons.person, color: Colors.white)),
      title: Text(name, style: const TextStyle(fontWeight: FontWeight.bold)),
      subtitle: Row(
        children: [
          Icon(icon, size: 14, color: iconColor),
          const SizedBox(width: 4),
          Text(subtitle),
        ],
      ),
      trailing: IconButton(
        icon: const Icon(Icons.videocam_outlined, color: Colors.brown),
        onPressed: () => _startVideoCall(context, name),
      ),
    );
  }

  void _startVideoCall(BuildContext context, String name) {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => VideoCallPage(name: name)),
    );
  }

  void _showStartCallDialog(BuildContext context) {
    showModalBottomSheet(
      context: context,
      builder: (context) => Container(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('Start New Call', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            const SizedBox(height: 24),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                _callOption(Icons.call, 'Voice Call'),
                _callOption(Icons.videocam, 'Video Call'),
                _callOption(Icons.screen_share, 'Screen Share'),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _callOption(IconData icon, String label) {
    return Column(
      children: [
        CircleAvatar(
          radius: 30,
          backgroundColor: Colors.brown[50],
          child: Icon(icon, color: Colors.brown, size: 28),
        ),
        const SizedBox(height: 8),
        Text(label, style: const TextStyle(fontSize: 12)),
      ],
    );
  }
}

class VideoCallPage extends StatelessWidget {
  final String name;
  const VideoCallPage({super.key, required this.name});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      body: Stack(
        children: [
          // Main Video (Remote)
          Center(
            child: Container(
              color: Colors.grey[900],
              child: const Icon(Icons.person, size: 100, color: Colors.white24),
            ),
          ),
          // Local Video (Small)
          Positioned(
            top: 40,
            right: 20,
            child: Container(
              width: 100,
              height: 150,
              decoration: BoxDecoration(
                color: Colors.grey[800],
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.white24),
              ),
              child: const Icon(Icons.person, color: Colors.white24),
            ),
          ),
          // Controls
          Positioned(
            bottom: 40,
            left: 0,
            right: 0,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                _callControl(Icons.mic, Colors.white24),
                _callControl(Icons.videocam, Colors.white24),
                _callControl(Icons.screen_share, Colors.white24),
                _callControl(Icons.call_end, Colors.red, size: 32, onPressed: () => Navigator.pop(context)),
              ],
            ),
          ),
          Positioned(
            top: 50,
            left: 20,
            child: Text(name, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );
  }

  Widget _callControl(IconData icon, Color color, {double size = 24, VoidCallback? onPressed}) {
    return CircleAvatar(
      radius: 28,
      backgroundColor: color,
      child: IconButton(
        icon: Icon(icon, color: Colors.white, size: size),
        onPressed: onPressed ?? () {},
      ),
    );
  }
}
