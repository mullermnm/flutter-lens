import SwiftUI

struct SavingsPreview: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 22) {
            Text("Overview").font(.largeTitle.bold())
            VStack(alignment: .leading, spacing: 10) {
                Text("Total savings").font(.subheadline)
                Text("$2,450.00").font(.system(size: 36, weight: .semibold))
            }
            .foregroundStyle(.white)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(24)
            .background(Color(red: 0.08, green: 0.25, blue: 0.27), in: RoundedRectangle(cornerRadius: 24))
            Text("Recent activity").font(.title2.bold())
            HStack { Text("Weekly savings"); Spacer(); Text("+$100").fontWeight(.medium) }
            Divider()
            HStack { Text("Deposit"); Spacer(); Text("+$250").fontWeight(.medium) }
            Spacer()
        }
        .padding(24)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(Color(red: 0.95, green: 0.97, blue: 0.98))
        .foregroundStyle(Color(red: 0.09, green: 0.15, blue: 0.17))
    }
}
@MainActor func buildPreview() -> some View { SavingsPreview() }
