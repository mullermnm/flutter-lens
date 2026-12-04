import 'package:flutter/material.dart';

class InteractionPage extends StatefulWidget {
  const InteractionPage({super.key});
  @override
  State<InteractionPage> createState() => _InteractionPageState();
}

class _InteractionPageState extends State<InteractionPage> {
  bool expanded = false;
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Savings')),
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            FilledButton(
              key: const ValueKey('show-details'),
              onPressed: () => setState(() => expanded = true),
              child: const Text.rich(
                TextSpan(
                  text: 'Show ',
                  children: [
                    TextSpan(
                      text: 'details',
                      semanticsLabel: 'account details',
                      style: TextStyle(fontWeight: FontWeight.bold),
                    ),
                  ],
                ),
              ),
            ),
            if (expanded) const Text('Balance: 2400 ETB'),
            const Offstage(
              child: Text('Hidden preview label', key: ValueKey('hidden-label')),
            ),
          ],
        ),
      ),
    );
  }
}
