import 'package:flutter/material.dart';

class AdminPanel extends StatelessWidget {
  const AdminPanel({super.key});

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 3,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Admin Panel'),
          bottom: const TabBar(
            tabs: [
              Tab(text: 'Members'),
              Tab(text: 'Roles'),
              Tab(text: 'Settings'),
            ],
          ),
        ),
        body: TabBarView(
          children: [
            _buildMembersTab(),
            _buildRolesTab(),
            _buildSettingsTab(),
          ],
        ),
      ),
    );
  }

  Widget _buildMembersTab() {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        _memberItem('Atugonza (Me)', 'Main Admin', true),
        _memberItem('Sarah Miller', 'Partial Admin', false),
        _memberItem('John Doe', 'Member', false),
        _memberItem('Emily Chen', 'Member', false),
      ],
    );
  }

  Widget _memberItem(String name, String role, bool isMain) {
    return ListTile(
      leading: const CircleAvatar(child: Icon(Icons.person)),
      title: Text(name),
      subtitle: Text(role),
      trailing: isMain ? const Icon(Icons.star, color: Colors.amber) : const Icon(Icons.more_vert),
    );
  }

  Widget _buildRolesTab() {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        _roleCard('Main Admin', 'Full control over the portal, members, and settings.'),
        _roleCard('Partial Admin', 'Can manage messages, groups, and moderate content.'),
        _roleCard('Member', 'Standard access to chat, calls, and family tree.'),
      ],
    );
  }

  Widget _roleCard(String title, String description) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            Text(description, style: const TextStyle(color: Colors.grey)),
          ],
        ),
      ),
    );
  }

  Widget _buildSettingsTab() {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        SwitchListTile(
          title: const Text('Allow Member Invitations'),
          value: true,
          onChanged: (v) {},
        ),
        SwitchListTile(
          title: const Text('Enable Group Formation'),
          value: true,
          onChanged: (v) {},
        ),
        SwitchListTile(
          title: const Text('Auto-Archive Inactive Groups'),
          value: false,
          onChanged: (v) {},
        ),
      ],
    );
  }
}
