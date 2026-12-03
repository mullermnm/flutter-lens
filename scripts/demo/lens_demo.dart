import 'package:flutter/material.dart';

class LensDemoPage extends StatelessWidget {
  const LensDemoPage({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: const Color(0xfff3f6f7),
    appBar: AppBar(title: const Text('Savings'), backgroundColor: const Color(0xfff3f6f7)),
    body: Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: const Color(0xff153f42),
              borderRadius: BorderRadius.circular(24),
            ),
            child: const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Total savings', style: TextStyle(color: Colors.white70)),
                SizedBox(height: 12),
                Text('\$2,450.00', style: TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.bold)),
              ],
            ),
          ),
          const SizedBox(height: 24),
          const Text('Your goals', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16)),
            child: const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(children: [
                  Icon(Icons.savings_outlined, color: Color(0xff153f42)),
                  SizedBox(width: 12),
                  SizedBox(width: 90, child: Text('Emergency savings', maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 17, fontWeight: FontWeight.w600))),
                ]),
                SizedBox(height: 16),
                LinearProgressIndicator(value: .65, minHeight: 8, color: Color(0xff16796e)),
                SizedBox(height: 8),
                Text('65% of goal'),
              ],
            ),
          ),
          const SizedBox(height: 24),
          const Text('Recent activity', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
          const ListTile(leading: Icon(Icons.account_balance_wallet_outlined), title: Text('Weekly deposit'), trailing: Text('+\$100')),
        ],
      ),
    ),
  );
}
