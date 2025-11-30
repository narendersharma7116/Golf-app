namespace GolfApi.Dtos
{
    public class TeeBoxDto
    {
        public string Name { get; set; } = string.Empty;
        public string Color { get; set; } = string.Empty;
        public decimal Rating { get; set; }
        public int Slope { get; set; }
    }
}
